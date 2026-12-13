import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const { ObjectId } = Schema.Types;

const schema = new Schema(
  {
    studentId: { type: ObjectId, ref: 'Student', required: true },
    paperId: { type: ObjectId, ref: 'PYQPaper', required: true },
    paperInfo: { title: String, subjectCode: String, examYear: Number },
  },
  { timestamps: true }
);
schema.index({ studentId: 1, createdAt: -1 });

export default model('DownloadHistory', schema);
