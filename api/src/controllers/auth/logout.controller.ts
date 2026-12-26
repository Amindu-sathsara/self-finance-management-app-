import type { RequestHandler } from 'express';
import { Session } from '../../models/index.js';
import { clearRefreshCookies } from '../../lib/session.js';
import { hashRefreshToken } from '../../lib/tokens.js';

export const logoutUser: RequestHandler = async (req, res) => {
  const bearer = /^Bearer\s+(\S+)$/i.exec(req.get('authorization') ?? '')?.[1];
  const token = req.cookies.refreshToken
    ?? req.body?.refreshToken
    ?? req.cookies.session
    ?? req.body?.token
    ?? bearer;
  if (typeof token === 'string') {
    await Session.deleteOne({ tokenHash: hashRefreshToken(token) });
  }
  clearRefreshCookies(res);
  res.status(204).end();
};
