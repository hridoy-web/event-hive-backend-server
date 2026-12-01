import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { HTTP_STATUS } from '../constants/httpStatus.ts';
import { ApiError } from '../utils/ApiError.ts';

type ValidationTarget = 'body' | 'query' | 'params';

// Validate request data with Zod
export const validate = (schema: z.ZodType, target: ValidationTarget = 'body') => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    
    const input = target === 'body' ? (req.body ?? {}) : req[target];
    const result = await schema.safeParseAsync(input);

    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || target,
        message: issue.message,
      }));

      next(new ApiError(HTTP_STATUS.BAD_REQUEST, 'Validation Error', formattedErrors));
      return;
    }

    if (target === 'body') {
      req.body = result.data;
    } else {
      
      Object.defineProperty(req, target, {
        value: result.data,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }

    next();
  };
};