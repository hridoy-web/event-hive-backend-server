import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../types/express.d.ts';
import { ApiError } from '../utils/ApiError.ts';
import { verifyToken } from '../utils/jwt.ts';

// Verify Bearer JWT and attach user
export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new ApiError(401, 'Authentication token is required'));
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    next(new ApiError(401, 'Authentication token is required'));
    return;
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired token'));
  }
};

// Restrict route access by user role
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission to perform this action'));
      return;
    }

    next();
  };
};