// This must be the first import to register path aliases
import 'tsconfig-paths/register';
import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import http from 'http';
import morgan from 'morgan';
import allRoutes from './routes/index.route';
import { languageMiddleware } from './middleware/language.middleware';
const { initI18n } = require('./locales/index');

dotenv.config();

async function app() {
  const app: Application = express();

  // 🌍 Initialize i18n
  await initI18n();
  console.log('🌍 i18n initialized');

  // Middleware
  app.use(cors({ origin: '*' }));
  app.use(helmet());
  app.use(morgan('dev'));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(express.json({ limit: '1mb' }));

  // 🌐 Language middleware
  app.use(languageMiddleware);

  app.use('/api', allRoutes);

  // Health check
  app.get('/health', (_req: Request, res: Response) => {
    res.send('🚗 Car Rental API is running...');
  });

  // Start server
  const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
  const server = http.createServer(app);

  server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

app();
