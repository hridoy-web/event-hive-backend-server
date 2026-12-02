import { z } from 'zod';

const MAX_PG_INT = 2_147_483_647;

// Validate positive PostgreSQL integer ID
export const idParamSchema = z.strictObject({
  id: z
    .string({ error: 'ID is required' })
    .regex(/^[1-9]\d*$/, { error: 'ID must be a positive integer' })
    .transform(Number)
    .refine((val) => Number.isSafeInteger(val) && val <= MAX_PG_INT, {
      error: 'ID is out of valid range',
    }),
});

export type IdParam = z.infer<typeof idParamSchema>;