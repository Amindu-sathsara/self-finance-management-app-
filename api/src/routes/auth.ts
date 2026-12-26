import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireUser } from '../lib/auth.js';
import { registerUser } from '../controllers/auth/register.controller.js';
import { loginUser } from '../controllers/auth/login.controller.js';
import { logoutUser } from '../controllers/auth/logout.controller.js';
import { getMe } from '../controllers/auth/me.controller.js';
import { refreshUser } from '../controllers/auth/refresh.controller.js';

export const auth = Router();
auth.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 }));

auth.post('/register', registerUser);
auth.post('/login', loginUser);
auth.post('/refresh', refreshUser);
auth.post('/logout', logoutUser);
auth.get('/me', requireUser, getMe);
