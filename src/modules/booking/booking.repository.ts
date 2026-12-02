import type { PoolClient } from 'pg';
import { pool } from '../../config/db.ts';
import type {
  BookingRecord,
  CreateBookingParams,
  LockedEventForBooking,
  UserBookingItem,
} from './booking.types.ts';

const BOOKING_COLUMNS = `
  id, event_id, attendee_id, tickets_booked,
  total_price, status, created_at, updated_at
`;

interface UserBookingJoinRow {
  id: number;
  tickets_booked: number;
  total_price: string;
  status: 'confirmed' | 'cancelled';
  created_at: Date;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
}

// Lock event row for booking
export const lockEventForBooking = async (
  client: PoolClient,
  eventId: number
): Promise<LockedEventForBooking | null> => {
  const query = `
    SELECT id, organizer_id, date, available_seats, price
    FROM events
    WHERE id = $1
    FOR UPDATE;
  `;

  const { rows } = await client.query<LockedEventForBooking>(query, [eventId]);
  return rows[0] ?? null;
};

// Adjust available seats on event
export const updateEventAvailableSeats = async (
  client: PoolClient,
  eventId: number,
  seatDelta: number
): Promise<void> => {
  const query = `
    UPDATE events
    SET available_seats = available_seats + $1,
        updated_at = NOW()
    WHERE id = $2;
  `;

  await client.query(query, [seatDelta, eventId]);
};

// Insert confirmed booking record
export const insertBooking = async (
  client: PoolClient,
  params: CreateBookingParams
): Promise<BookingRecord> => {
  const query = `
    INSERT INTO bookings (
      event_id, attendee_id, tickets_booked, total_price, status
    )
    VALUES ($1, $2, $3, $4, 'confirmed')
    RETURNING ${BOOKING_COLUMNS};
  `;

  const values = [
    params.event_id,
    params.attendee_id,
    params.tickets_booked,
    params.total_price,
  ];

  const { rows } = await client.query<BookingRecord>(query, values);
  return rows[0]!;
};

// Fetch user bookings with event
export const findBookingsByUserId = async (
  userId: number
): Promise<UserBookingItem[]> => {
  const query = `
    SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id AS event_id,
      e.title AS event_title,
      e.date AS event_date,
      e.location AS event_location
    FROM bookings b
    INNER JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC;
  `;

  const { rows } = await pool.query<UserBookingJoinRow>(query, [userId]);

  return rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

// Lock booking row for cancellation
export const lockBookingById = async (
  client: PoolClient,
  bookingId: number
): Promise<BookingRecord | null> => {
  const query = `
    SELECT ${BOOKING_COLUMNS}
    FROM bookings
    WHERE id = $1
    FOR UPDATE;
  `;

  const { rows } = await client.query<BookingRecord>(query, [bookingId]);
  return rows[0] ?? null;
};

// Mark booking status as cancelled
export const markBookingCancelled = async (
  client: PoolClient,
  bookingId: number
): Promise<BookingRecord> => {
  const query = `
    UPDATE bookings
    SET status = 'cancelled',
        updated_at = NOW()
    WHERE id = $1
    RETURNING ${BOOKING_COLUMNS};
  `;

  const { rows } = await client.query<BookingRecord>(query, [bookingId]);
  return rows[0]!;
};