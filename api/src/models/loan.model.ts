import { Schema, model } from 'mongoose';
import { centsField, userIdField } from './fields.js';

const loanSchema = new Schema(
  {
    userId: userIdField,
    lender: { type: String, required: true },
    type: String,
    principalCents: centsField,
    annualRate: { type: Number, required: true, min: 0 },
    method: { type: String, enum: ['flat', 'reducing', 'compound'], required: true },
    months: { type: Number, required: true, min: 1 },
    startDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export const Loan = model('Loan', loanSchema);
