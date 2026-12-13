import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const { ObjectId } = Schema.Types;

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, trim: true, default: '' },
    passwordHash: { type: String, required: true, select: false },
    collegeName: { type: String, trim: true, default: '' },
    courseId: { type: ObjectId, ref: 'Course', default: null },
    branchId: { type: ObjectId, ref: 'Branch', default: null },
    semesterId: { type: ObjectId, ref: 'Semester', default: null },
    isEmailVerified: { type: Boolean, default: false },
    termsAcceptedAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default model('Student', schema);
