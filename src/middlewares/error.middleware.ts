import type { ErrorRequestHandler } from 'express';
import { ApiError } from '../utils/ApiError.ts';

interface PgError extends Error {
  code?: string;
}

interface HttpSyntaxError extends SyntaxError {
  status?: number;
}

// Format all thrown errors centrally
export const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors !== undefined ? { errors: err.errors } : {}),
    });
    return;
  }

  // Handle malformed JSON request bodies
  if (err instanceof SyntaxError && (err as HttpSyntaxError).status === 400) {
    res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
    });
    return;
  }

  const pgErr = err as PgError;

  // Map duplicate key constraint error
  if (pgErr.code === '23505') {
    res.status(409).json({
      success: false,
      message: 'Resource already exists',
    });
    return;
  }

  // Map foreign key constraint error
  if (pgErr.code === '23503') {
    res.status(400).json({
      success: false,
      message: 'Referenced resource does not exist',
    });
    return;
  }

  // Map invalid syntax and check errors
  if (pgErr.code === '22P02' || pgErr.code === '23514') {
    res.status(400).json({
      success: false,
      message: 'Invalid input data',
    });
    return;
  }

  // Log unexpected internal failures safely
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};