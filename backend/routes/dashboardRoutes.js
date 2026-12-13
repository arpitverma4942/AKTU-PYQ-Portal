import { Router } from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Student from '../models/Student.js';
import Session from '../models/Session.js';
import Branch from '../models/Branch.js';
import Semester from '../models/Semester.js';
import PYQPaper from '../models/PYQPaper.js';
import Favorite from '../models/Favorite.js';
import DownloadHistory from '../models/DownloadHistory.js';
import RecentView from '../models/RecentView.js';
import { strongPassword } from '../validators/student.js';

const router = Router();
const mine = (req) => ({ studentId: req.student._id });

const paperPopulateOptions = {
  path: 'paperId',
  select: 'title examType fileSize createdAt isActive',
  populate: [
    { path: 'subjectId', select: 'name code' },
    { path: 'examYearId', select: 'year' },
  ],
};

router.put('/profile', async (req, res) => {
  for (const key of ['name', 'mobile', 'collegeName', 'courseId', 'branchId', 'semesterId']) {
    if (req.body?.[key] !== undefined) req.student.set(key, req.body[key]);
  }
  const s = req.student;
  if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(s.name) || (s.mobile && !/^[0-9]{10}$/.test(s.mobile))) {
    return res.status(400).json({ message: 'Invalid name or mobile number format.' });
  }
  if (s.branchId && s.courseId && s.semesterId) {
    const [branch, semester] = await Promise.all([Branch.findById(s.branchId), Semester.findById(s.semesterId)]);
    if (String(branch?.courseId) !== String(s.courseId) || !semester?.branchIds.map(String).includes(String(s.branchId))) {
      return res.status(400).json({ message: 'Course, branch, and semester selection do not match.' });
    }
  }
  await s.save();
  res.json({ message: 'Profile updated successfully.' });
});

router.post('/change-password', async (req, res) => {
  const { currentPassword, password, confirmPassword } = req.body || {};
  if (!strongPassword(password) || password !== confirmPassword) {
    return res.status(400).json({ message: 'Please enter a strong password and ensure both passwords match.' });
  }
  const { passwordHash } = await Student.findById(req.student._id).select('+passwordHash');
  if (!(await bcrypt.compare(String(currentPassword), passwordHash))) {
    return res.status(400).json({ message: 'Current password is incorrect.' });
  }
  await Student.updateOne({ _id: req.student._id }, { passwordHash: await bcrypt.hash(password, 12) });
  await Session.deleteMany({ userId: req.student._id, _id: mongoose.trusted({ $ne: req.session._id }) });
  res.json({ message: 'Password updated successfully.' });
});

router.get('/favorites', async (req, res) => {
  const rows = await Favorite.find(mine(req)).populate(paperPopulateOptions);
  res.json(rows.filter((r) => r.paperId?.isActive).map((r) => r.paperId));
});

router.post('/favorites/:paperId', async (req, res) => {
  if (!(await PYQPaper.exists({ _id: req.params.paperId, isActive: true }))) {
    return res.status(404).json({ message: 'Question paper not found.' });
  }
  await Favorite.create({ ...mine(req), paperId: req.params.paperId });
  res.status(201).json({ message: 'Added to favorites.' });
});

router.delete('/favorites/:paperId', async (req, res) => {
  await Favorite.deleteOne({ ...mine(req), paperId: req.params.paperId });
  res.json({ message: 'Removed from favorites.' });
});

router.get('/download-history', async (req, res) => {
  const rows = await DownloadHistory.find(mine(req)).sort({ createdAt: -1 }).limit(20).populate(paperPopulateOptions);
  res.json(rows.filter((r) => r.paperId?.isActive));
});

router.get('/recent', async (req, res) => {
  const rows = await RecentView.find(mine(req)).sort({ viewedAt: -1 }).limit(10).populate(paperPopulateOptions);
  res.json(rows.filter((r) => r.paperId?.isActive).map((r) => r.paperId));
});

export default router;
