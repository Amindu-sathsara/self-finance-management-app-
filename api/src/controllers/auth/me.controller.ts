import type { RequestHandler } from 'express';
import { User } from '../../models/index.js';

export const getMe: RequestHandler = async (_req, res) => {
  const user = await User.findById(res.locals.userId);
  if (!user) return res.status(401).json({ error: 'Please log in' });

  res.json({
    id: user.id,
    fullName: user.fullName,
    birthday: user.birthday,
    email: user.email,
    currency: user.currency,
  });
};
