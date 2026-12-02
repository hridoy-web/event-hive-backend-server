import type { z } from 'zod';
import type {
  createEventSchema,
  eventQuerySchema,
  updateEventSchema,
} from './event.validation.ts';

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventQueryInput = z.infer<typeof eventQuerySchema>;

// Base event record matching schema
export interface EventRecord {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

// Nested organizer info for detail
export interface EventOrganizer {
  id: number;
  name: string;
  email: string;
}

// Single event response with organizer
export interface EventWithOrganizer extends EventRecord {
  organizer: EventOrganizer;
}

// Parameters for inserting an event
export interface CreateEventParams extends CreateEventInput {
  organizer_id: number;
}

// Parameters for dynamic event update
export interface UpdateEventFields extends UpdateEventInput {
  available_seats?: number;
}