import path from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { requireUser } from './lib/auth.js';
import { assertAuthConfig } from './lib/tokens.js';
import { auth } from './routes/auth.js';
import { categories } from './routes/categories.js';
import { transactions } from './routes/transactions.js';
import { summary } from './routes/summary.js';

const app = express();
app.set('trust proxy', 1);
const webOrigin = process.env.WEB_ORIGIN ?? (
  process.env.NODE_ENV === 'production' ? undefined : 'http://localhost:5173'
);
if (webOrigin) app.use(cors({ origin: webOrigin, credentials: true }));
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/v1/auth', auth);
app.use('/api/v1/categories', requireUser, categories);
app.use('/api/v1/transactions', requireUser, transactions);
app.use('/api/v1/summary', requireUser, summary);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

if (process.env.NODE_ENV === 'production') {
  const web = path.resolve(import.meta.dirname, '../../web/dist');
  app.use(express.static(web));
  app.get('/{*splat}', (_req, res) => res.sendFile(path.join(web, 'index.html')));
}

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
};
app.use(onError);

const port = Number(process.env.PORT) || 4000;
assertAuthConfig();
app.listen(port, () => console.log(`API ready on http://localhost:${port}`));