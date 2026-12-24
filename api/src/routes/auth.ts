import { randomBytes } from 'node:crypto';
import { Router, type Response } from 'express';
import argon2 from 'argon2';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { Category, Session, User } from '../models/index.js';
import { hash, requireUser } from '../lib/auth.js';

export const auth = Router();
auth.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 }));

const Credentials = z.object({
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

async function startSession(req: { get(name: string): string | undefined }, res: Response, userId: unknown) {
  const token = randomBytes(32).toString('hex');
  const maxAge = 30 * 24 * 60 * 60 * 1000;
  await Session.create({ tokenHash: hash(token), userId, expiresAt: new Date(Date.now() + maxAge) });
  res.cookie('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge,
  });
  // The mobile app asks for the token in the body
  //return req.get('x-client') === 'mobile' ? { token } : {};
  return { token };
}

auth.post('/register', async (req, res) => {
  const parsed = Credentials.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email and a password of at least 10 characters' });
  const { email, password } = parsed.data;
  if (await User.exists({ email: email.toLowerCase() })) return res.status(409).json({ error: 'That email is already registered' });

  const user = await User.create({ email, passwordHash: await argon2.hash(password) });
  await Category.insertMany(STARTER_CATEGORIES.map((c) => ({ ...c, userId: user._id })));
  const extra = await startSession(req, res, user._id);
  res.status(201).json({ id: user.id, email: user.email, currency: user.currency, ...extra });

});

auth.post('/login', async (req, res) => {
  console.log("login endpoint reached")
  const parsed = Credentials.safeParse(req.body);
  const user = parsed.success ? await User.findOne({ email: parsed.data.email.toLowerCase() }) : null;
  if (!parsed.success || !user || !(await argon2.verify(user.passwordHash, parsed.data.password))) {
    return res.status(401).json({ error: 'Wrong email or password' });
  }
  const extra = await startSession(req, res, user._id);
  res.json({ id: user.id, email: user.email, currency: user.currency, ...extra });
});

auth.post('/logout', async (req, res) => {
  const token = req.cookies.session ?? req.headers.authorization?.replace('Bearer ', '');
  if (token) await Session.deleteOne({ tokenHash: hash(String(token)) });
  res.clearCookie('session');
  res.status(204).end();
});

auth.get('/me', requireUser, async (_req, res) => {
  const user = await User.findById(res.locals.userId);
  if (!user) return res.status(401).json({ error: 'Please log in' });
  res.json({ id: user.id, email: user.email, currency: user.currency });
});