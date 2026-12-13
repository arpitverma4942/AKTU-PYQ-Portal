import { Router } from 'express';
import Course from '../models/Course.js';
import ExamYear from '../models/ExamYear.js';
import Branch from '../models/Branch.js';
import Semester from '../models/Semester.js';
import Subject from '../models/Subject.js';
import PYQPaper from '../models/PYQPaper.js';
import { requireAdmin, requirePermission } from '../middleware/auth.js';
import { checkSubjectRelations } from '../services/academicRules.js';

const resources = {
  courses: { Model: Course, sort: 'name', uses: [[Branch, 'courseId'], [Semester, 'courseId'], [Subject, 'courseId'], [PYQPaper, 'courseId']] },
  'exam-years': { Model: ExamYear, sort: '-year', uses: [[PYQPaper, 'examYearId']] },
  branches: { Model: Branch, sort: 'name', uses: [[Semester, 'branchIds'], [Subject, 'branchIds']] },
  semesters: { Model: Semester, sort: 'number', uses: [[Subject, 'semesterId'], [PYQPaper, 'semesterId']] },
  subjects: { Model: Subject, sort: 'name', uses: [[PYQPaper, 'subjectId']] },
};

async function checkRelations(doc) {
  const name = doc.constructor.modelName;
  if (['Branch', 'Semester'].includes(name) && !(await Course.findById(doc.courseId))) return 'Selected course not found.';
  if (name === 'Semester') {
    for (const id of doc.branchIds) {
      const branch = await Branch.findById(id);
      if (String(branch?.courseId) !== String(doc.courseId)) return 'Selected branch does not belong to this course.';
    }
  }
  if (name === 'Subject') {
    const branches = await Promise.all(doc.branchIds.map((id) => Branch.findById(id)));
    return checkSubjectRelations(doc, await Semester.findById(doc.semesterId), branches.filter(Boolean));
  }
  return null;
}

async function save(doc, res, status) {
  await doc.validate();
  const problem = await checkRelations(doc);
  if (problem) return res.status(400).json({ message: problem });
  res.locals.recordId = doc.id;
  res.status(status).json(await doc.save());
}

const router = Router();
for (const [path, { Model, sort, uses }] of Object.entries(resources)) {
  router.get(`/${path}`, async (req, res) => {
    const filter = { isActive: true };
    for (const key of ['courseId', 'branchIds', 'semesterId']) {
      if (req.query[key] && Model.schema.path(key)) filter[key] = String(req.query[key]);
    }
    res.json(await Model.find(filter).sort(sort));
  });
  router.get(`/admin/${path}`, requireAdmin, async (req, res) => res.json(await Model.find().sort(sort)));
  router.post(`/${path}`, requireAdmin, requirePermission('master'), (req, res) => save(new Model(req.body), res, 201));
  router.put(`/${path}/:id`, requireAdmin, requirePermission('master'), async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Record not found.' });
    const before = (doc.branchIds || []).map(String);
    for (const key of ['name', 'code', 'year', 'number', 'isActive', 'branchIds']) {
      if (req.body?.[key] !== undefined && Model.schema.path(key)) doc.set(key, req.body[key]);
    }
    if (Model === Semester) {
      const kept = doc.branchIds.map(String);
      for (const branch of before.filter((id) => !kept.includes(id))) {
        if (await Subject.exists({ semesterId: doc._id, branchIds: branch })) {
          return res.status(409).json({ message: 'Subjects exist for this branch in selected semester.' });
        }
      }
    }
    await save(doc, res, 200);
  });
  router.delete(`/${path}/:id`, requireAdmin, requirePermission('master'), async (req, res) => {
    for (const [Dependent, field] of uses) {
      if (await Dependent.exists({ [field]: req.params.id })) {
        return res.status(409).json({ message: 'Record has associated dependent data. Delete dependent records first.' });
      }
    }
    await Model.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  });
}
export default router;
