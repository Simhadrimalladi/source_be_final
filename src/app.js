import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import path from 'path';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middlewares/error.js';

export function createApp() {
  const app = express();

  const origin = process.env.CORS_ORIGIN || '*';
  app.use(cors({ origin, credentials: true }));
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(morgan('dev'));

  // allow base64 images in JSON
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // static uploads
  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  app.use('/uploads', express.static(uploadsDir));

  app.get('/health', (req, res) => res.json({ ok: true }));
  app.use('/api', apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
