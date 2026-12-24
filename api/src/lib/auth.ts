import { createHash } from 'node:crypto';
import type { RequestHandler } from 'express';
import './db.js';
import { Session } from '../models/index.js';

export const hash = (t: string) => createHash('sha256').update(t).digest('hex');


export const requireUser: RequestHandler = async (req, res, next) => {
  const token = req.cookies.session ?? req.headers.authorization?.replace('Bearer ', '');
  const session = token && await Session.findOne({ tokenHash: hash(String(token)) });
  if (!session || session.expiresAt < new Date()) return res.status(401).json({ error: 'Please log in' });
  res.locals.userId = session.userId;
  next();
};