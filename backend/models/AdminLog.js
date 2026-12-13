import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const { ObjectId } = Schema.Types;

const schema = new Schema(
  {
    adminId: { type: ObjectId, ref: 'Admin' },
    role: String,
    action: { type: String, required: true, trim: true },
    recordId: ObjectId,
    metadata: Schema.Types.Mixed,
  },
  { timestamps: true }
);
schema.index({ createdAt: -1 });
schema.index({ adminId: 1, createdAt: -1 });

export default model('AdminLog', schema);
