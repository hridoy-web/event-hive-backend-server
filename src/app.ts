import express, { type Request, type Response } from 'express';
import { pool } from './config/db.ts';
import { HTTP_STATUS } from './constants/httpStatus.ts';
import { globalErrorHandler } from './middlewares/error.middleware.ts';
import { notFound } from './middlewares/notFound.middleware.ts';
import apiRouter from './routes/index.ts';

const app = express();

// Parse JSON request bodies
app.use(express.json({ limit: '16kb' }));

// Root status check endpoint
app.get('/', (_req: Request, res: Response) => {
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'EventHive Server is running smoothly',
  });
});

// Verify database connection health
app.get('/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.set('Cache-Control', 'no-store');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Database connection is okay',
      data: {
        status: 'ok',
        db: 'up',
      },

    });

  } catch (error) {
    console.error('Health check DB error:', error);
    res.set('Cache-Control', 'no-store');

    res.status(HTTP_STATUS.SERVICE_UNAVAILABLE).json({
      success: false,
      message: 'Database connection failed',
      data: {
        status: 'error',
        db: 'down',
      },

    });
  }
});

// API routes
app.use('/api/v1', apiRouter);

// Handle unmatched routes and errors
app.use(notFound);
app.use(globalErrorHandler);

export default app;