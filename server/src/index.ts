import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import publicRoutes from './routes/public';
import authRoutes from './routes/auth';
import adminRoutes from './routes/admin';
import sitemapRoutes from './routes/sitemap';

const app = express();

if (!fs.existsSync(env.uploadDir)) {
  fs.mkdirSync(env.uploadDir, { recursive: true });
}
if (!fs.existsSync(env.privateUploadDir)) {
  fs.mkdirSync(env.privateUploadDir, { recursive: true });
}

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: env.isProd ? env.clientUrl : true,
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/api/health', async (_req, res) => {
  let dbOk = false;
  try {
    const { db } = await import('./config/db');
    await db.raw('select 1');
    dbOk = true;
  } catch {
    dbOk = false;
  }
  res.json({ ok: true, service: 'tololus', env: env.nodeEnv, db: dbOk });
});

app.use(sitemapRoutes);
app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

app.use('/uploads', express.static(env.uploadDir));

const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
const publicDir = path.join(__dirname, '..', '..', 'public');

if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
}

if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Tololus server listening on port ${env.port}`);
});

export default app;
