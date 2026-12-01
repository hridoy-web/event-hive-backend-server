import type { NextFunction, Request, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus.ts';
import type { UserRole } from '../types/express.d.ts';
import { ApiError } from '../utils/ApiError.ts';
import { verifyToken } from '../utils/jwt.ts';

// Support both Bearer and raw tokens
const extractToken = (authHeader?: string): string | null => {
  if (!authHeader) return null;

  const trimmed = authHeader.trim();
  if (!trimmed || trimmed.toLowerCase() === 'bearer') return null;

  if (trimmed.toLowerCase().startsWith('bearer ')) {
    const token = trimmed.slice(7).trim();
    return token || null;
  }

  // Reject unsupported schemes containing spaces
  if (trimmed.includes(' ')) return null;

  return trimmed;
};

// Verify JWT and attach req.user
export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const token = extractToken(req.headers.authorization);

  if (!token) {
    next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Authentication token is required'));
    return;
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid or expired token'));
  }
};

// Restrict route access by role
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new ApiError(
          HTTP_STATUS.FORBIDDEN,
          'You do not have permission to perform this action'
        )
      );
      return;
    }

    next();
  };
};