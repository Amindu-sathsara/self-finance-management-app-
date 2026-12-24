import { Schema, model } from 'mongoose';

const userId = { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true } as const;
const cents = { type: Number, required: true, min: 0, validate: Number.isInteger } as const;

export const User = model('User', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  currency: { type: String, default: 'LKR' },
}, { timestamps: true }));

export const Session = model('Session', new Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId,
  expiresAt: { type: Date, required: true, expires: 0 },
}));

export const Category = model('Category', new Schema({
  userId,
  name: { type: String, required: true },
  kind: { type: String, enum: ['INCOME', 'EXPENSE'], required: true },
  essential: { type: Boolean, default: false },
}).index({ userId: 1, name: 1, kind: 1 }, { unique: true }));

export const Transaction = model('Transaction', new Schema({
  userId,
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  amountCents: cents,
  date: { type: Date, required: true },
  note: String,
}, { timestamps: true }).index({ userId: 1, date: -1 }));

export const Loan = model('Loan', new Schema({
  userId,
  lender: { type: String, required: true },
  type: String,
  principalCents: cents,
  annualRate: { type: Number, required: true, min: 0 },
  method: { type: String, enum: ['flat', 'reducing', 'compound'], required: true },
  months: { type: Number, required: true, min: 1 },
  startDate: { type: Date, required: true },
}, { timestamps: true }));

export const PersonalDebt = model('PersonalDebt', new Schema({
  userId,
  person: { type: String, required: true },
  direction: { type: String, enum: ['LENT', 'BORROWED'], required: true },
  amountCents: cents,
  repaidCents: { ...cents, default: 0 },
  dueDate: Date,
}, { timestamps: true }));