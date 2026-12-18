import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import expenseRoutes from './routes/expenseRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      },
    });
  });

  app.use('/api/expenses', expenseRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
