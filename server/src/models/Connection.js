import mongoose from 'mongoose';

const connectionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['postgresql', 'mysql'], required: true },
    host: { type: String, required: true },
    port: { type: Number, required: true },
    database: { type: String, required: true },
    username: { type: String, required: true },
    passwordEncrypted: { type: String, required: true },
    ssl: { type: Boolean, default: false },
    lastTestedAt: Date,
    lastTestStatus: { type: String, enum: ['success', 'failed', null], default: null },
  },
  { timestamps: true }
);

export const Connection = mongoose.model('Connection', connectionSchema);
