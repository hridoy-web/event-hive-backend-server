import type { z } from 'zod';
import type { UserRole } from '../../types/express.d.ts';
import type { loginSchema, signupSchema } from './auth.validation.ts';

// Infer request payload types
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// Response payload for signup endpoint
export interface RegisteredUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

// Nested user object for login
export interface LoginUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

// Response payload for login endpoint
export interface LoginResponse {
  token: string;
  user: LoginUser;
}