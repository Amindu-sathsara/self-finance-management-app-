import { Router } from 'express';
import { z } from 'zod';
import { Category, Transaction } from '../models/index.js';

export const transactions = Router();

const Input = z.object({
  categoryId: z.string().regex(/^[a-f0-9]{24}$/i),
  amount: z.number().positive().max(999_999_999),
  date: z.coerce.date(),
  note: z.string().max(200).optional(),
});

transactions.get('/', async (_req, res) => {
  res.json(await Transaction.find({ userId: res.locals.userId })
    .populate('categoryId', 'name kind')
    .sort({ date: -1 })
    .limit(100));
});

transactions.post('/', async (req, res) => {
  const parsed = Input.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const userId = res.locals.userId;
  const { amount, ...data } = parsed.data;
  const owned = await Category.exists({ _id: data.categoryId, userId });
  if (!owned) return res.status(404).json({ error: 'Category not found' });
  res.status(201).json(await Transaction.create({ ...data, userId, amountCents: Math.round(amount * 100) }));
});