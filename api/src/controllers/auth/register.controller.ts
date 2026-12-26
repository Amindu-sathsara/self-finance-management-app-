import type { RequestHandler } from 'express';
import argon2 from 'argon2';
import { z } from 'zod';
import { Category, User } from '../../models/index.js';
import { startSession } from '../../lib/session.js';

const RegisterSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  birthday: z.coerce.date().refine(
    (d) => d < new Date() && d.getFullYear() >= 1900,
    { message: 'Enter a valid birthday in the past' }
  ),
  email: z.email(),
  password: z.string().min(10).max(200),
});

const STARTER_CATEGORIES = [
  { name: 'Salary', kind: 'INCOME', essential: false },
  { name: 'Business', kind: 'INCOME', essential: false },
  { name: 'Other income', kind: 'INCOME', essential: false },
  { name: 'Food', kind: 'EXPENSE', essential: true },
  { name: 'Medicine', kind: 'EXPENSE', essential: true },
  { name: 'Transport', kind: 'EXPENSE', essential: true },
  { name: 'Bills', kind: 'EXPENSE', essential: true },
  { name: 'Other', kind: 'EXPENSE', essential: false },
];

export const registerUser: RequestHandler = async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Enter a valid full name, birthday, email, and a password of at least 10 characters',
      details: z.flattenError(parsed.error).fieldErrors,
    });
  }

  const { fullName, birthday, email, password } = parsed.data;
  if (await User.exists({ email: email.toLowerCase() })) {
    return res.status(409).json({ error: 'That email is already registered' });
  }

  const user = await User.create({
    fullName,
    birthday,
    email,
    passwordHash: await argon2.hash(password),
  });
  await Category.insertMany(STARTER_CATEGORIES.map((c) => ({ ...c, userId: user._id })));

  const extra = await startSession(res, user._id, req.get('x-client') === 'mobile');
  res.status(201).json({
    id: user.id,
    fullName: user.fullName,
    birthday: user.birthday,
    email: user.email,
    currency: user.currency,
    ...extra,
  });
};
