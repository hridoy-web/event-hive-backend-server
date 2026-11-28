import type { ErrorRequestHandler } from 'express';
import { ApiError } from '../utils/ApiError.ts';

interface PgError extends Error {
  code?: string;
}

export const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors !== undefined ? { errors: err.errors } : {}),
    });
    return;
  }

  const pgErr = err as PgError;

  if (pgErr.code === '23505') {
    res.status(409).json({
      success: false,
      message: 'Resource already exists',
    });
    return;
  }

  if (pgErr.code === '23503') {
    res.status(400).json({
      success: false,
      message: 'Referenced resource does not exist',
    });
    return;
  }

  if (pgErr.code === '22P02') {
    res.status(400).json({
      success: false,
      message: 'Invalid input format',
    });
    return;
  }

  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};