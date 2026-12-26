import { Schema, model } from 'mongoose';
import { userIdField } from './fields.js';

const sessionSchema = new Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: userIdField,
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const Session = model('Session', sessionSchema);
