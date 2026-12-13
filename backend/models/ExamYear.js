import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const { ObjectId } = Schema.Types;

const schema = new Schema(
  {
    year: { type: Number, required: true, unique: true, min: 2000, max: 2100 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default model('ExamYear', schema);
