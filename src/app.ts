import express, { type Request, type Response } from 'express';
import { pool } from './config/db.ts';
import { HTTP_STATUS } from './constants/httpStatus.ts';
import { globalErrorHandler } from './middlewares/error.middleware.ts';
import { notFound } from './middlewares/notFound.middleware.ts';
import apiRouter from './routes/index.ts';

const app = express();

// Parse incoming JSON payloads
app.use(express.json({ limit: '16kb' }));

// Check root endpoint
app.get('/', (_req: Request, res: Response) => {
  res.set('Cache-Control', 'no-store');

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'EventHive Server is running smoothly',
  });
});

// check DB Connection
app.get('/health', async (_req: Request, res: Response) => {
  res.set('Cache-Control', 'no-store');

  try {
    await pool.query('SELECT 1');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Database connection is okay',
      data: {
        status: 'ok',
        db: 'up',
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Health check DB error:', error);

    res.status(HTTP_STATUS.SERVICE_UNAVAILABLE).json({
      success: false,
      message: 'Database connection failed',
      data: {
        status: 'error',
        db: 'down',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

// Mount versioned API routes
app.use('/api/v1', apiRouter);

// Handle 404 and global errors
app.use(notFound);
app.use(globalErrorHandler);

export default app;