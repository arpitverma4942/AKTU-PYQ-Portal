import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const { ObjectId } = Schema.Types;

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    courseId: { type: ObjectId, ref: 'Course', required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
schema.index({ courseId: 1, code: 1 }, { unique: true });

export default model('Branch', schema);
