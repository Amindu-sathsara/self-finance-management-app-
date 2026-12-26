import type { RequestHandler } from 'express';
import './db.js';
import { Session } from '../models/index.js';
import { verifyAccessToken } from './tokens.js';

export const requireUser: RequestHandler = async (req, res, next) => {
  const match = /^Bearer\s+(\S+)$/i.exec(req.get('authorization') ?? '');
  if (!match) return res.status(401).json({ error: 'Please log in' });

  const claims = await verifyAccessToken(match[1]);
  if (!claims) return res.status(401).json({ error: 'Please log in' });

  const activeSession = await Session.exists({
    _id: claims.sessionId,
    userId: claims.userId,
    expiresAt: { $gt: new Date() },
  });
  if (!activeSession) return res.status(401).json({ error: 'Please log in' });

  res.locals.userId = claims.userId;
  next();
};