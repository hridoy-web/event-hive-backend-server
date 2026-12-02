import { z } from 'zod';

const MAX_PG_INT = 2_147_483_647;

// Schema for POST /api/v1/bookings
export const createBookingSchema = z.strictObject({
  event_id: z
    .int({ error: 'Event ID must be an integer' })
    .positive({ error: 'Event ID must be greater than 0' })
    .max(MAX_PG_INT, { error: 'Event ID is out of valid range' }),
  tickets_booked: z
    .int({ error: 'Tickets booked must be an integer' })
    .positive({ error: 'Must be at least 1' })
    .max(MAX_PG_INT, { error: 'Tickets booked exceeds allowed limit' }),
});