import { Router } from 'express';
import { z } from 'zod';
import { Category } from '../models/index.js';

export const categories = Router();

categories.get('/', async (_req, res) => {
  res.json(await Category.find({ userId: res.locals.userId }).sort({ kind: 1, name: 1 }));
});

const Input = z.object({
  name: z.string().trim().min(1).max(40),
  kind: z.enum(['INCOME', 'EXPENSE']),
  essential: z.boolean().default(false),
});

categories.post('/', async (req, res) => {
  const parsed = Input.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  try {
    res.status(201).json(await Category.create({ ...parsed.data, userId: res.locals.userId }));
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return res.status(409).json({ error: 'That category already exists' });
    throw e;
  }
});