import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.ts';
import type { AuthUser, UserRole } from '../types/express.d.ts';

const isValidRole = (role: unknown): role is UserRole =>
  role === 'attendee' || role === 'organizer';

// Sign JWT with user payload
export const signToken = (payload: AuthUser): string => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
};

// Verify JWT and validate payload
export const verifyToken = (token: string): AuthUser => {
  const decoded = jwt.verify(token, env.JWT_SECRET);

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.id !== 'number' ||
    !isValidRole(decoded.role)
  ) {
    throw new Error('Invalid token payload');
  }

  return {
    id: decoded.id,
    role: decoded.role,
  };
};