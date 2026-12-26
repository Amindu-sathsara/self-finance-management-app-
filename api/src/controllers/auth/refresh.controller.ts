import type { RequestHandler } from 'express';
import { z } from 'zod';
import { rotateSession, setRefreshCookie } from '../../lib/session.js';

const RefreshBody = z.object({
  refreshToken: z.string().min(1).optional(),
}).strict();

export const refreshUser: RequestHandler = async (req, res) => {
  const parsed = RefreshBody.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: 'Invalid refresh token request' });

  const bearer = /^Bearer\s+(\S+)$/i.exec(req.get('authorization') ?? '')?.[1];
  const token = req.cookies.refreshToken
    ?? parsed.data.refreshToken
    ?? req.cookies.session
    ?? bearer;
  if (typeof token !== 'string') {
    return res.status(401).json({ error: 'Please log in' });
  }

  const rotated = await rotateSession(token);
  if (!rotated) {
    return res.status(401).json({ error: 'Please log in' });
  }

  setRefreshCookie(res, rotated.refreshToken);
  res.clearCookie('session');

  res.json({
    accessToken: rotated.accessToken,
    ...(req.get('x-client') === 'mobile' ? { refreshToken: rotated.refreshToken } : {}),
  });
};
