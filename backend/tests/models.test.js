import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import mongoose from 'mongoose';
import { checkSubjectRelations } from '../services/academicRules.js';

for (const file of readdirSync(new URL('../models', import.meta.url))) await import(`../models/${file}`);
const { Subject, PYQPaper } = mongoose.models;

test('saare 17 models load hote hain', () => {
  assert.equal(Object.keys(mongoose.models).length, 17);
});

test('required fields aur galat values pakdi jaati hain', () => {
  assert.ok(new Subject({}).validateSync().errors.branchIds);
  assert.ok(new PYQPaper({ examType: 'galat' }).validateSync().errors.examType);
});

test('subject relationships', () => {
  const semester = { courseId: 'c1', branchIds: ['b1'] };
  const branches = [{ _id: 'b1', courseId: 'c1' }, { _id: 'b2', courseId: 'c1' }];
  const subject = { courseId: 'c1', branchIds: ['b1'] };
  assert.equal(checkSubjectRelations(subject, semester, branches), null);
  assert.ok(checkSubjectRelations({ ...subject, branchIds: ['b2'] }, semester, branches));
  assert.ok(checkSubjectRelations({ ...subject, courseId: 'c2' }, semester, branches));
});
