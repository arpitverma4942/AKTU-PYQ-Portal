import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const { ObjectId } = Schema.Types;

const schema = new Schema(
  {
    studentId: { type: ObjectId, ref: 'Student', required: true },
    paperId: { type: ObjectId, ref: 'PYQPaper', required: true },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
schema.index({ studentId: 1, paperId: 1 }, { unique: true });
schema.index({ studentId: 1, viewedAt: -1 });

export default model('RecentView', schema);
