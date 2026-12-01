import type { z } from 'zod';
import type { UserRole } from '../../types/express.d.ts';
import type { loginSchema, signupSchema } from './auth.validation.ts';

// Infer request payload types
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// Define sanitized user response
export interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
}

// Define authentication response payload
export interface AuthResponse {
  user: SafeUser;
  token: string;
}