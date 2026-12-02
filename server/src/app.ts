import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { apiLimiter, isAllowedOrigin, verifyOrigin } from './middleware/security';
import { asyncHandler, errorHandler, notFoundHandler } from './lib/http';
import { databaseCollections, databaseHealth } from './db';
import authRoutes from './routes/auth';
import publicRoutes from './routes/public';
import accountRoutes from './routes/account';
import customerRoutes from './routes/customer';
import driverRoutes from './routes/driver';
import merchantRoutes from './routes/merchant';
import adminRoutes from './routes/admin';
import uploadRoutes from './routes/uploads';

const app = express();
app.disable('x-powered-by');

if (env.isProd) app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) callback(null, true);
      else callback(new Error('Origen no permitido por CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use(verifyOrigin);

app.use(
  '/uploads',
  express.static(env.uploadDir, {
    maxAge: env.isProd ? '7d' : 0,
    immutable: false,
    index: false,
    dotfiles: 'deny',
    setHeaders(res) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  }),
);

app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/merchant', merchantRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);

app.get(
  '/health',
  asyncHandler(async (_req, res) => {
    await databaseCollections();
    await databaseHealth();
    res.json({
      status: 'ok',
      service: 'yupper-api',
      database: 'connected',
      time: new Date().toISOString(),
    });
  }),
);

app.get('/api', (_req, res) => {
  res.json({
    name: 'YUPPER API',
    version: '1.0.0',
    docs: '/api/public/health',
  });
});

const clientDist = path.resolve(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { maxAge: env.isProd ? '1h' : 0 }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      next();
      return;
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
