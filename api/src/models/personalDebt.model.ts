import { Schema, model } from 'mongoose';
import { centsField, userIdField } from './fields.js';

const personalDebtSchema = new Schema(
  {
    userId: userIdField,
    person: { type: String, required: true },
    direction: { type: String, enum: ['LENT', 'BORROWED'], required: true },
    amountCents: centsField,
    repaidCents: { ...centsField, default: 0 },
    dueDate: Date,
  },
  { timestamps: true }
);

export const PersonalDebt = model('PersonalDebt', personalDebtSchema);
