import type { NextFunction, Request, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus.ts';
import { ApiError } from '../utils/ApiError.ts';

export const notFound = (_req: Request, _res: Response, next: NextFunction): void => {
  next(new ApiError(HTTP_STATUS.NOT_FOUND, 'Route not found'));
};