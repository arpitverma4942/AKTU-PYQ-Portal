import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const { ObjectId } = Schema.Types;

const schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    courseId: { type: ObjectId, ref: 'Course', required: true },
    examYearId: { type: ObjectId, ref: 'ExamYear', required: true },
    semesterId: { type: ObjectId, ref: 'Semester', required: true },
    subjectId: { type: ObjectId, ref: 'Subject', required: true },
    examType: { type: String, enum: ['regular', 'carry_over', 'special', 'other'], required: true },
    description: { type: String, trim: true, maxlength: 1000 },
    fileUrl: { type: String, required: true, select: false },
    storagePublicId: { type: String, required: true, select: false },
    originalFileName: { type: String, required: true, trim: true },
    fileSize: { type: Number, required: true, min: 1 },
    downloadCount: { type: Number, default: 0 },
    uploadedBy: { type: ObjectId, ref: 'Admin', required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
schema.index({ subjectId: 1, isActive: 1, examYearId: -1 });
schema.index({ createdAt: -1 });

export default model('PYQPaper', schema);
