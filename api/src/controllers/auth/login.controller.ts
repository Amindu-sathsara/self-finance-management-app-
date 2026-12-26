import type { RequestHandler } from 'express';
import argon2 from 'argon2';
import { z } from 'zod';
import { User } from '../../models/index.js';
import { startSession } from '../../lib/session.js';

const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(10).max(200),
});

export const loginUser: RequestHandler = async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  const user = parsed.success
    ? await User.findOne({ email: parsed.data.email.toLowerCase() })
    : null;

  if (!parsed.success || !user || !(await argon2.verify(user.passwordHash, parsed.data.password))) {
    return res.status(401).json({ error: 'Wrong email or password' });
  }

  const extra = await startSession(res, user._id, req.get('x-client') === 'mobile');
  res.json({
    id: user.id,
    fullName: user.fullName,
    birthday: user.birthday,
    email: user.email,
    currency: user.currency,
    ...extra,
  });
};
