import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import animalsRoutes from './routes/animalsRoutes.js';
import avitoRoutes from './routes/avitoRoutes.js';
import curatorsRoutes from './routes/curatorsRoutes.js';
import shopRoutes from './routes/shopRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');

  app.use(
    cors({
      origin(origin, callback) {
        // Запросы без Origin (curl, Postman, серверные проверки) разрешаем.
        if (!origin || env.clientOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'lapadoma-api', time: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/animals', animalsRoutes);
  app.use('/api/avito', avitoRoutes);
  app.use('/api/curators', curatorsRoutes);
  app.use('/api/shop', shopRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
