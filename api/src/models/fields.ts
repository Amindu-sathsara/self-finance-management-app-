import { Schema } from 'mongoose';

export const userIdField = {
  type: Schema.Types.ObjectId,
  ref: 'User',
  required: true,
  index: true,
} as const;

export const centsField = {
  type: Number,
  required: true,
  min: 0,
  validate: Number.isInteger,
} as const;
