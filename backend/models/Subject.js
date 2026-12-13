import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const { ObjectId } = Schema.Types;

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    courseId: { type: ObjectId, ref: 'Course', required: true },
    semesterId: { type: ObjectId, ref: 'Semester', required: true },
    branchIds: { type: [{ type: ObjectId, ref: 'Branch' }], validate: [(v) => v.length > 0, 'Kam se kam ek branch chahiye'] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
schema.index({ courseId: 1, semesterId: 1, code: 1 }, { unique: true });
schema.index({ branchIds: 1, semesterId: 1 });
schema.index({ code: 1 });

export default model('Subject', schema);
