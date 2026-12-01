import { z } from 'zod';

// Validate user signup request body
export const signupSchema = z.strictObject({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, { error: 'Name must be at least 2 characters' })
    .max(255, { error: 'Name must not exceed 255 characters' }),
  email: z
    .email({ error: 'Invalid email address' })
    .trim()
    .toLowerCase(),
  password: z
    .string({ error: 'Password is required' })
    .min(6, { error: 'Password must be at least 6 characters' })
    .max(72, { error: 'Password must not exceed 72 characters' }),
  role: z
    .enum(['attendee', 'organizer'], {
      error: 'Role must be either attendee or organizer',
    })
    .default('attendee'),
});

// Validate user login request body
export const loginSchema = z.strictObject({
  email: z
    .email({ error: 'Invalid email address' })
    .trim()
    .toLowerCase(),
  password: z
    .string({ error: 'Password is required' })
    .min(1, { error: 'Password is required' }),
});