import express, { Express } from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config/env.js';
import { requestLogger } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

export const createApp = (): Express => {
  const app = express();

  // Middleware
  app.use(
    cors({
      origin: [config.CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);

  // Static uploads directory (for menu photos, avatar images)
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Mount API Routes
  app.use(config.API_PREFIX, routes);

  // Fallback 404 handler for API routes
  app.use('*', (req, res) => {
    res.status(404).json({
      success: false,
      message: `Resource ${req.originalUrl} not found on this server.`,
    });
  });

  // Centralized Error Handler
  app.use(errorHandler);

  return app;
};
