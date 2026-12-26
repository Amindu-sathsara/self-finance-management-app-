import { Schema, model } from 'mongoose';
import { centsField, userIdField } from './fields.js';

const transactionSchema = new Schema(
  {
    userId: userIdField,
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    amountCents: centsField,
    date: { type: Date, required: true },
    note: String,
  },
  { timestamps: true }
).index({ userId: 1, date: -1 });

export const Transaction = model('Transaction', transactionSchema);
