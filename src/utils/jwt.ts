import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.ts';
import type { AuthUser } from '../types/express.d.ts';

// Sign JWT with user payload
export const signToken = (payload: AuthUser): string => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
};

// Verify JWT and return payload
export const verifyToken = (token: string): AuthUser => {
  const decoded = jwt.verify(token, env.JWT_SECRET) as AuthUser;

  return {
    id: decoded.id,
    role: decoded.role,
  };
};