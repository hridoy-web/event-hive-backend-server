import express, { type Request, type Response } from 'express'
import { notFound } from './middlewares/notFound.middleware.ts';
import { globalErrorHandler } from './middlewares/error.middleware.ts';
import { pool } from './config/db.ts';

const app = express();

// Parse JSON request bodies
app.use(express.json({ limit: '16kb' }));

// server root endpoint check
app.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: 'EventHive Server is running smoothly',
    })
})

// verify database connection health
app.get('/health', async (_req: Request, res: Response) => {
    try {
        await pool.query('SELECT 1');
        res.set('Cache-Control', 'no-store');

        res.status(200).json({
            success: true,
            message: 'Database connection is okay',
            data: {
                status: 'ok',
                db: 'up'
            }
        })

    } catch (error) {
        console.error('Health check DB error:', error);
        res.set('Catche-Control', 'no-store');

        res.status(503).json({
            success: false,
            message: 'Database connection is failed',
            data: {
                status: 'error',
                db: 'down'
            }
        })
    }
})

// Handle global errors
app.use(notFound);
app.use(globalErrorHandler);

export default app;