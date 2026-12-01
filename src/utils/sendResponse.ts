import type { Response } from 'express';
import type { HttpStatusCode } from '../constants/httpStatus.ts';

// Send standardized JSON success response
export const sendResponse = <T>(
  res: Response,
  statusCode: HttpStatusCode,
  message: string,
  data?: T
): void => {
  res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined ? { data } : {}),
  });
};