import { z } from 'zod';

const MAX_PG_INT = 2_147_483_647;
const MAX_PRICE = 99_999_999.99;

const validDateSchema = z
  .string({ error: 'Event date is required' })
  .trim()
  .min(1, { error: 'Event date is required' })
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    error: 'Event date must be a valid date string',
  });

// Shared field rules for events
const eventBaseFields = {
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(1, { error: 'Title cannot be empty' })
    .max(255, { error: 'Title cannot exceed 255 characters' }),
  description: z
    .string({ error: 'Description is required' })
    .trim()
    .min(1, { error: 'Description cannot be empty' }),
  category: z
    .string({ error: 'Category is required' })
    .trim()
    .min(1, { error: 'Category cannot be empty' })
    .max(100, { error: 'Category cannot exceed 100 characters' }),
  date: validDateSchema,
  location: z
    .string({ error: 'Location is required' })
    .trim()
    .min(1, { error: 'Location cannot be empty' })
    .max(255, { error: 'Location cannot exceed 255 characters' }),
  total_seats: z
    .int({ error: 'Total seats must be an integer' })
    .positive({ error: 'Total seats must be greater than 0' })
    .max(MAX_PG_INT, { error: 'Total seats exceeds allowed limit' }),
  price: z
    .number({ error: 'Price must be a number' })
    .finite({ error: 'Price must be a valid number' })
    .min(0, { error: 'Price cannot be negative' })
    .max(MAX_PRICE, { error: 'Price exceeds allowed limit' }),
};

// Schema for POST /api/v1/events
export const createEventSchema = z.strictObject(eventBaseFields);

// Schema for PATCH /api/v1/events/:id
export const updateEventSchema = z
  .strictObject({
    title: eventBaseFields.title.optional(),
    description: eventBaseFields.description.optional(),
    category: eventBaseFields.category.optional(),
    date: eventBaseFields.date.optional(),
    location: eventBaseFields.location.optional(),
    total_seats: eventBaseFields.total_seats.optional(),
    price: eventBaseFields.price.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    error: 'At least one field must be provided for update',
  });

// Schema for GET /api/v1/events query
export const eventQuerySchema = z.object({
  search: z.string().trim().optional(),
});