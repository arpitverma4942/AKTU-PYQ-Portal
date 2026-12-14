import { Router } from 'express';
import multer from 'multer';
import Subject from '../models/Subject.js';
import ExamYear from '../models/ExamYear.js';
import PYQPaper from '../models/PYQPaper.js';
import DownloadHistory from '../models/DownloadHistory.js';
import RecentView from '../models/RecentView.js';
import { findStudent } from '../middleware/studentAuth.js';
import { requireAdmin, requirePermission } from '../middleware/auth.js';
import { isPdf, uploadPdf, signedUrl, deletePdf } from '../services/storage.js';

const router = Router();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1 } });

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const details = [{ path: 'subjectId', select: 'name code' }, { path: 'examYearId', select: 'year' }];

router.get('/', async (req, res) => {
  const filter = { isActive: true };
  for (const key of ['subjectId', 'examYearId', 'examType']) if (req.query[key]) filter[key] = String(req.query[key]);
  const q = String(req.query.q || '').trim().slice(0, 60);
  if (q && !filter.subjectId) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    const subjects = await Subject.find({ $or: [{ name: pattern }, { code: pattern }], isActive: true }).select('_id');
    filter.subjectId = subjects.map((s) => s._id);
  }
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const sort = req.query.sort === 'year' ? { 'year.year': -1, createdAt: -1 } : { createdAt: -1 };
  const [rows, total] = await Promise.all([
    PYQPaper.aggregate([
      { $match: PYQPaper.find(filter).cast() },
      { $lookup: { from: ExamYear.collection.name, localField: 'examYearId', foreignField: '_id', as: 'year' } },
      { $sort: sort },
      { $skip: (page - 1) * 10 },
      { $limit: 10 },
      { $unset: ['fileUrl', 'storagePublicId', 'uploadedBy', 'year'] },
    ]),
    PYQPaper.countDocuments(filter),
  ]);
  const items = await PYQPaper.populate(rows, details);
  res.json({ items, total, page, pages: Math.ceil(total / 10) });
});

router.get('/popular-subjects', async (req, res) => {
  try {
    const rows = await PYQPaper.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$subjectId', downloads: { $sum: '$downloadCount' } } },
      { $sort: { downloads: -1 } },
      { $limit: 6 },
    ]);
    const validIds = rows.map((r) => r._id).filter(Boolean);
    let subjects = await Subject.find({ _id: { $in: validIds }, isActive: true }).select('name code');
    if (!subjects.length) {
      subjects = await Subject.find({ isActive: true }).limit(6).select('name code');
    }
    res.json(subjects);
  } catch (e) {
    const fallback = await Subject.find({ isActive: true }).limit(6).select('name code');
    res.json(fallback);
  }
});

router.post('/', requireAdmin, requirePermission('upload'), upload.single('pdf'), async (req, res) => {
  if (!isPdf(req.file)) return res.status(400).json({ message: 'Please upload a valid PDF file.' });
  const { title, examYearId, subjectId, examType, description } = req.body;
  const subject = await Subject.findById(subjectId);
  if (!subject || !(await ExamYear.findById(examYearId))) return res.status(400).json({ message: 'Selected subject or exam year is invalid.' });
  const paper = new PYQPaper({
    title, examYearId, subjectId, examType, description,
    courseId: subject.courseId, semesterId: subject.semesterId,
    originalFileName: req.file.originalname, fileSize: req.file.size, uploadedBy: req.admin._id,
    fileUrl: 'pending', storagePublicId: 'pending',
  });
  await paper.validate();
  const file = await uploadPdf(req.file.buffer);
  paper.set({ fileUrl: file.secure_url, storagePublicId: file.public_id });
  try {
    await paper.save();
  } catch (error) {
    await deletePdf(file.public_id);
    throw error;
  }
  res.locals.recordId = paper.id;
  res.status(201).json({ id: paper.id, message: 'Question paper uploaded successfully.' });
});

router.get('/admin/all', requireAdmin, async (req, res) => {
  const filter = req.query.subjectId ? { subjectId: String(req.query.subjectId) } : {};
  const q = String(req.query.q || '').trim().slice(0, 60);
  if (q) filter.title = new RegExp(escapeRegex(q), 'i');
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const [items, total] = await Promise.all([
    PYQPaper.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20),
    PYQPaper.countDocuments(filter),
  ]);
  res.json({ items, pages: Math.ceil(total / 20) });
});

router.put('/:id', requireAdmin, requirePermission('upload'), async (req, res) => {
  const paper = await PYQPaper.findById(req.params.id).select('+fileUrl +storagePublicId');
  if (!paper) return res.status(404).json({ message: 'Question paper not found.' });
  for (const key of ['title', 'examType', 'description', 'examYearId', 'subjectId', 'isActive']) {
    if (req.body?.[key] !== undefined) paper.set(key, req.body[key]);
  }
  const subject = await Subject.findById(paper.subjectId);
  if (!subject || !(await ExamYear.findById(paper.examYearId))) return res.status(400).json({ message: 'Selected subject or exam year is invalid.' });
  paper.set({ courseId: subject.courseId, semesterId: subject.semesterId });
  await paper.save();
  res.json({ message: 'Question paper updated successfully.' });
});

router.put('/:id/file', requireAdmin, requirePermission('upload'), upload.single('pdf'), async (req, res) => {
  if (!isPdf(req.file)) return res.status(400).json({ message: 'Please upload a valid PDF file.' });
  const paper = await PYQPaper.findById(req.params.id).select('+fileUrl +storagePublicId');
  if (!paper) return res.status(404).json({ message: 'Question paper not found.' });
  const oldId = paper.storagePublicId;
  const file = await uploadPdf(req.file.buffer);
  paper.set({ fileUrl: file.secure_url, storagePublicId: file.public_id, originalFileName: req.file.originalname, fileSize: req.file.size });
  try {
    await paper.save();
  } catch (error) {
    await deletePdf(file.public_id);
    throw error;
  }
  await deletePdf(oldId).catch((e) => console.error(e.message));
  res.json({ message: 'PDF file replaced successfully.' });
});

router.get(['/:id/view', '/:id/download'], async (req, res) => {
  const paper = await PYQPaper.findOne({ _id: req.params.id, isActive: true }).select('+storagePublicId');
  if (!paper) return res.status(404).json({ message: 'Question paper not found.' });
  const file = await fetch(signedUrl(paper.storagePublicId));
  if (!file.ok) return res.status(502).json({ message: 'PDF file could not be retrieved from storage.' });
  if (req.path.endsWith('/download')) {
    await PYQPaper.updateOne({ _id: paper._id }, { $inc: { downloadCount: 1 } });
    res.attachment(paper.originalFileName);
  }
  const found = await findStudent(req);
  if (found) {
    const owner = { studentId: found.student._id, paperId: paper._id };
    if (req.path.endsWith('/download')) {
      await paper.populate([{ path: 'subjectId', select: 'code' }, { path: 'examYearId', select: 'year' }]);
      await DownloadHistory.create({ ...owner, paperInfo: { title: paper.title, subjectCode: paper.subjectId?.code, examYear: paper.examYearId?.year } });
    } else {
      await RecentView.updateOne(owner, { viewedAt: new Date() }, { upsert: true });
    }
  }
  res.type('application/pdf').send(Buffer.from(await file.arrayBuffer()));
});

router.get('/:id', async (req, res) => {
  const paper = await PYQPaper.findOne({ _id: req.params.id, isActive: true }).select('-uploadedBy').populate(details);
  if (!paper) return res.status(404).json({ message: 'Question paper not found.' });
  res.json(paper);
});

router.delete('/:id', requireAdmin, requirePermission('delete'), async (req, res) => {
  const paper = await PYQPaper.findById(req.params.id).select('+storagePublicId');
  if (!paper) return res.status(404).json({ message: 'Question paper not found.' });
  await deletePdf(paper.storagePublicId);
  await paper.deleteOne();
  res.json({ success: true });
});

export default router;
