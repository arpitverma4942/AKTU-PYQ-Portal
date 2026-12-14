import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import Student from '../models/Student.js';
import Session from '../models/Session.js';
import VerifyToken from '../models/EmailVerificationToken.js';
import ResetToken from '../models/PasswordResetToken.js';
import { sendEmail } from '../services/email.js';
import { randomToken, hashToken } from '../services/token.js';
import { requireStudent } from '../middleware/studentAuth.js';
import dashboardRoutes from './dashboardRoutes.js';
import { registerError, strongPassword } from '../validators/student.js';

const router = Router();
const limit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, limit: max, message: { message: 'Too many requests. Please try again later.' } });
const cookie = () => ({
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
});
const DAY = 24 * 60 * 60 * 1000;
const clean = (email) => String(email || '').trim().toLowerCase();

async function mailToken(Model, student, path, subject, lifetime) {
  try {
    const token = randomToken();
    const owner = { userId: student._id, userType: 'Student' };
    await Model.deleteMany(owner);
    await Model.create({ ...owner, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + lifetime) });
    sendEmail(student.email, subject, `${process.env.CLIENT_URL}/${path}#${token}`).catch((e) => {
      console.error('⚠️ Send email background error:', e.message);
    });
  } catch (err) {
    console.error('⚠️ Token creation error:', err.message);
  }
}

async function useToken(Model, token) {
  const found = await Model.findOneAndDelete({ tokenHash: hashToken(token) });
  return found && found.expiresAt > new Date() && found.userType === 'Student' ? found : null;
}

router.post('/register', limit(5), async (req, res) => {
  const body = req.body || {};
  const problem = registerError(body);
  if (problem) return res.status(400).json({ message: problem });

  const { name, mobile = '', collegeName = '', courseId = null, branchId = null, semesterId = null } = body;
  const userEmail = clean(body.email);

  let student = await Student.findOne({ email: userEmail });
  if (student) {
    if (student.isEmailVerified) {
      return res.status(400).json({ message: 'An account with this email is already registered and verified. Please sign in.' });
    }
  } else {
    student = await Student.create({
      name,
      mobile: String(mobile).trim(),
      collegeName: String(collegeName).trim(),
      courseId: courseId || null,
      branchId: branchId || null,
      semesterId: semesterId || null,
      email: userEmail,
      passwordHash: await bcrypt.hash(body.password, 12),
      termsAcceptedAt: new Date(),
      isEmailVerified: false,
    });
  }

  // Send real verification email via Gmail SMTP (Port 465 SSL)
  await mailToken(VerifyToken, student, 'verify-email', 'Verify your AKTU PYQ email address', DAY);

  res.status(201).json({
    message: 'Registration successful! A verification link has been sent to your email address.'
  });
});

router.post('/verify-email', limit(10), async (req, res) => {
  const found = await useToken(VerifyToken, req.body?.token);
  if (!found) return res.status(400).json({ message: 'Verification link is invalid or has expired.' });
  await Student.updateOne({ _id: found.userId }, { isEmailVerified: true });
  res.json({ message: 'Email address verified successfully. You can now log in.' });
});

router.post('/resend-verification', limit(3), async (req, res) => {
  const student = await Student.findOne({ email: clean(req.body?.email) });
  if (student && !student.isEmailVerified) await mailToken(VerifyToken, student, 'verify-email', 'Verify your AKTU PYQ email address', DAY);
  res.json({ message: 'If account verification is pending, a verification link has been sent.' });
});

router.post('/login', limit(10), async (req, res) => {
  const student = await Student.findOne({ email: clean(req.body?.email) }).select('+passwordHash');
  const ok = student && (await bcrypt.compare(String(req.body.password), student.passwordHash));
  if (!ok || !student.isActive || !student.isEmailVerified) {
    return res.status(401).json({ message: 'Invalid email/password or account email address is not verified yet.' });
  }
  const sid = randomToken();
  await Session.create({ userId: student._id, userType: 'Student', tokenHash: hashToken(sid), expiresAt: new Date(Date.now() + DAY) });
  const token = jwt.sign({ id: student.id, sid }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.cookie('student_token', token, { ...cookie(), maxAge: DAY }).json({ name: student.name });
});

router.get('/profile', requireStudent, (req, res) => res.json(req.student));
router.post('/logout', requireStudent, async (req, res) => {
  await req.session.deleteOne();
  res.clearCookie('student_token', cookie()).json({ message: 'Logged out successfully.' });
});

router.post('/forgot-password', limit(3), async (req, res) => {
  const student = await Student.findOne({ email: clean(req.body?.email) });
  if (student) await mailToken(ResetToken, student, 'reset-password', 'Reset your password', 15 * 60 * 1000);
  res.json({ message: 'If the email is registered, a password reset link has been sent.' });
});

router.post('/reset-password', limit(10), async (req, res) => {
  const { token, password, confirmPassword } = req.body || {};
  if (!strongPassword(password) || password !== confirmPassword) {
    return res.status(400).json({ message: 'Password must be strong and both passwords must match.' });
  }
  const found = await useToken(ResetToken, token);
  if (!found) return res.status(400).json({ message: 'Reset link is invalid or has expired.' });
  await Student.updateOne({ _id: found.userId }, { passwordHash: await bcrypt.hash(password, 12) });
  await Session.deleteMany({ userId: found.userId, userType: 'Student' });
  res.json({ message: 'Password updated successfully. Please log in.' });
});

router.use(requireStudent, dashboardRoutes);

export default router;
