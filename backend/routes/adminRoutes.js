import { Router } from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import Admin from '../models/Admin.js';
import Student from '../models/Student.js';
import Session from '../models/Session.js';
import ResetToken from '../models/PasswordResetToken.js';
import AdminLog from '../models/AdminLog.js';
import Course from '../models/Course.js';
import ExamYear from '../models/ExamYear.js';
import Branch from '../models/Branch.js';
import Semester from '../models/Semester.js';
import Subject from '../models/Subject.js';
import ContactMessage from '../models/ContactMessage.js';
import Setting from '../models/Setting.js';
import PYQPaper from '../models/PYQPaper.js';
import { requireAdmin, requirePermission, requireSuperAdmin, log } from '../middleware/auth.js';
import { sendEmail } from '../services/email.js';
import { randomToken, hashToken } from '../services/token.js';
import { strongPassword } from '../validators/student.js';

const router = Router();
const PERMISSIONS = ['master', 'upload', 'delete', 'logs'];
const HOUR = 60 * 60 * 1000;
const cookie = () => ({
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
});
const limit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, limit: max, message: { message: 'Too many requests. Please try again later.' } });
const clean = (email) => String(email || '').trim().toLowerCase();

async function sendSetLink(admin, subject, lifetime) {
  const token = randomToken();
  const owner = { userId: admin._id, userType: 'Admin' };
  await ResetToken.deleteMany(owner);
  await ResetToken.create({ ...owner, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + lifetime) });
  sendEmail(admin.email, subject, `${process.env.CLIENT_URL}/admin-reset#${token}`).catch((e) => console.error(e.message));
}

router.post('/login', limit(10), async (req, res) => {
  const admin = await Admin.findOne({ email: clean(req.body?.email) }).select('+passwordHash');
  if (!admin?.isActive || !(await bcrypt.compare(String(req.body.password), admin.passwordHash))) {
    await log(admin, 'FAILED_LOGIN');
    return res.status(401).json({ message: 'Invalid email address or password' });
  }
  const sid = randomToken();
  await Session.create({ userId: admin._id, userType: 'Admin', tokenHash: hashToken(sid), expiresAt: new Date(Date.now() + 2 * HOUR) });
  const token = jwt.sign({ id: admin.id, sid }, process.env.JWT_SECRET, { expiresIn: '2h' });
  await log(admin, 'LOGIN');
  res.cookie('admin_token', token, { ...cookie(), maxAge: 2 * HOUR }).json({ name: admin.name, role: admin.role });
});

router.post('/forgot-password', limit(3), async (req, res) => {
  const admin = await Admin.findOne({ email: clean(req.body?.email) });
  if (admin?.isActive) await sendSetLink(admin, 'Admin password reset', HOUR / 4);
  res.json({ message: 'If account exists, password reset link has been sent.' });
});

router.post('/reset-password', limit(10), async (req, res) => {
  const { token, password, confirmPassword } = req.body || {};
  if (!strongPassword(password) || password !== confirmPassword) {
    return res.status(400).json({ message: 'Please enter a strong password and ensure both passwords match.' });
  }
  const found = await ResetToken.findOneAndDelete({ tokenHash: hashToken(token) });
  if (found?.userType !== 'Admin' || found.expiresAt < new Date()) {
    return res.status(400).json({ message: 'Password reset link is invalid or has expired.' });
  }
  await Admin.updateOne({ _id: found.userId }, { passwordHash: await bcrypt.hash(password, 12) });
  await Session.deleteMany({ userId: found.userId });
  res.json({ message: 'Password set successfully. Please log in at /admin' });
});

router.use(requireAdmin);

router.get('/profile', (req, res) => res.json({ name: req.admin.name, role: req.admin.role, permissions: req.admin.permissions }));
router.put('/profile', async (req, res) => {
  req.admin.name = String(req.body?.name || '').trim();
  await req.admin.save();
  res.json({ message: 'Name updated successfully.' });
});

router.get('/students', requireSuperAdmin, async (req, res) => {
  const q = String(req.query.q || '').slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = q ? { $or: [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }] } : {};
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const [items, total] = await Promise.all([
    Student.find(filter).select('name email collegeName isActive isEmailVerified').sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20),
    Student.countDocuments(filter),
  ]);
  res.json({ items, pages: Math.ceil(total / 20) });
});

router.patch('/students/:id/status', requireSuperAdmin, async (req, res) => {
  const isActive = req.body?.isActive === true;
  const student = await Student.findByIdAndUpdate(req.params.id, { isActive });
  if (!student) return res.status(404).json({ message: 'Student account not found.' });
  if (!isActive) await Session.deleteMany({ userId: student._id });
  res.json({ message: 'Updated successfully.' });
});

router.put('/announcement', requireSuperAdmin, async (req, res) => {
  const value = String(req.body?.value || '').trim().slice(0, 200);
  await Setting.updateOne({ key: 'announcement' }, { value }, { upsert: true });
  res.json({ message: 'Announcement saved successfully.' });
});

router.post('/logout', async (req, res) => {
  await req.adminSession.deleteOne();
  res.clearCookie('admin_token', cookie()).json({ message: 'Logged out successfully.' });
});

router.post('/change-password', async (req, res) => {
  const { currentPassword, password } = req.body || {};
  const { passwordHash } = await Admin.findById(req.admin._id).select('+passwordHash');
  if (!strongPassword(password) || !(await bcrypt.compare(String(currentPassword), passwordHash))) {
    return res.status(400).json({ message: 'Current password is incorrect or new password is weak.' });
  }
  await Admin.updateOne({ _id: req.admin._id }, { passwordHash: await bcrypt.hash(password, 12) });
  await Session.deleteMany({ userId: req.admin._id, _id: mongoose.trusted({ $ne: req.adminSession._id }) });
  res.json({ message: 'Password changed successfully.' });
});

router.get('/stats', async (req, res) => {
  const models = { Courses: Course, ExamYears: ExamYear, Branches: Branch, Semesters: Semester, Subjects: Subject, Papers: PYQPaper, Students: Student, Admins: Admin };
  const counts = await Promise.all(Object.values(models).map((m) => m.countDocuments()));
  res.json(Object.fromEntries(Object.keys(models).map((name, i) => [name, counts[i]])));
});

router.get('/logs', requirePermission('logs'), async (req, res) => {
  const filter = req.admin.role === 'superadmin' ? {} : { adminId: req.admin._id };
  res.json(await AdminLog.find(filter).populate('adminId', 'name').sort({ createdAt: -1 }).limit(50));
});

router.get('/users', requireSuperAdmin, async (req, res) => res.json(await Admin.find().sort('name')));

router.get('/messages', requireSuperAdmin, async (req, res) => res.json(await ContactMessage.find().sort({ createdAt: -1 }).limit(30)));

router.post('/invite', requireSuperAdmin, async (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !/^\S+@\S+\.\S+$/.test(clean(email))) return res.status(400).json({ message: 'Please provide a valid name and email address.' });
  const admin = await Admin.create({
    name, email: clean(email), invitedBy: req.admin._id, permissions: ['upload'],
    passwordHash: await bcrypt.hash(randomToken(), 12),
  });
  res.locals.recordId = admin.id;
  await sendSetLink(admin, 'Admin invitation: set password', 24 * HOUR);
  res.status(201).json({ message: 'Invitation sent successfully.' });
});

router.patch('/users/:id/:field', requireSuperAdmin, async (req, res) => {
  const admin = await Admin.findById(req.params.id);
  if (!admin || admin.role === 'superadmin') return res.status(400).json({ message: 'This account cannot be modified.' });
  if (req.params.field === 'status') {
    admin.isActive = req.body?.isActive === true;
    if (!admin.isActive) await Session.deleteMany({ userId: admin._id });
  } else if (req.params.field === 'permissions') {
    admin.permissions = PERMISSIONS.filter((p) => req.body?.permissions?.includes(p));
  } else return res.status(404).json({ message: 'Route not found' });
  await admin.save();
  res.json({ message: 'Updated successfully.' });
});

export default router;
