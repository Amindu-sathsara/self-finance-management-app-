import type { Response } from 'express';
import type { Types } from 'mongoose';
import { Session } from '../models/index.js';
import {
  createAccessToken,
  createRefreshToken,
  hashRefreshToken,
  REFRESH_TOKEN_TTL_MS,
} from './tokens.js';

export function setRefreshCookie(res: Response, token: string) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
    maxAge: REFRESH_TOKEN_TTL_MS,
  });
}

export function clearRefreshCookies(res: Response) {
  res.clearCookie('refreshToken', { path: '/api/v1/auth' });
  res.clearCookie('session');
}

export async function startSession(res: Response, userId: Types.ObjectId, includeRefreshToken = false) {
  const refreshToken = createRefreshToken();
  const session = await Session.create({
    tokenHash: hashRefreshToken(refreshToken),
    userId,
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
  });

  const accessToken = await createAccessToken(String(userId), String(session._id));
  setRefreshCookie(res, refreshToken);
  return {
    accessToken,
    ...(includeRefreshToken ? { refreshToken } : {}),
  };
}

export async function rotateSession(refreshToken: string) {
  const tokenHash = hashRefreshToken(refreshToken);
  const now = new Date();
  const session = await Session.findOne({ tokenHash, expiresAt: { $gt: now } });
  if (!session) return null;

  const nextRefreshToken = createRefreshToken();
  const accessToken = await createAccessToken(String(session.userId), String(session._id));
  const rotated = await Session.findOneAndUpdate(
    { _id: session._id, tokenHash, expiresAt: { $gt: now } },
    {
      $set: {
        tokenHash: hashRefreshToken(nextRefreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    },
    { new: true },
  );
  if (!rotated) return null;

  return { accessToken, refreshToken: nextRefreshToken };
}
