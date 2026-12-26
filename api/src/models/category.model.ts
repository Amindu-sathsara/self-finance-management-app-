import { Schema, model } from 'mongoose';
import { userIdField } from './fields.js';

const categorySchema = new Schema({
  userId: userIdField,
  name: { type: String, required: true },
  kind: { type: String, enum: ['INCOME', 'EXPENSE'], required: true },
  essential: { type: Boolean, default: false },
}).index({ userId: 1, name: 1, kind: 1 }, { unique: true });

export const Category = model('Category', categorySchema);
