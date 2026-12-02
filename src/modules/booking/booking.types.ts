import type { z } from 'zod';
import type { createBookingSchema } from './booking.validation.ts';

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type BookingStatus = 'confirmed' | 'cancelled';

// Base booking record matching schema
export interface BookingRecord {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

// Nested event summary for history
export interface BookingEventSummary {
  id: number;
  title: string;
  date: Date;
  location: string;
}

// Response item for GET /bookings
export interface UserBookingItem {
  id: number;
  event: BookingEventSummary;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
}

// Locked event snapshot for booking
export interface LockedEventForBooking {
  id: number;
  organizer_id: number;
  date: Date;
  available_seats: number;
  price: string;
}

// Parameters for inserting a booking
export interface CreateBookingParams {
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
}