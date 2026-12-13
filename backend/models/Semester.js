import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const { ObjectId } = Schema.Types;

const schema = new Schema(
  {
    number: { type: Number, required: true, min: 1, max: 12 },
    courseId: { type: ObjectId, ref: 'Course', required: true },
    branchIds: { type: [{ type: ObjectId, ref: 'Branch' }], validate: [(v) => v.length > 0, 'Kam se kam ek branch chahiye'] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
schema.index({ courseId: 1, number: 1 }, { unique: true });

export default model('Semester', schema);
