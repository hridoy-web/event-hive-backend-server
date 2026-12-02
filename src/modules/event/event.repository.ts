import type { PoolClient } from 'pg';
import { pool } from '../../config/db.ts';
import type {
  CreateEventParams,
  EventRecord,
  EventWithOrganizer,
  UpdateEventFields,
} from './event.types.ts';

const EVENT_COLUMNS = `
  id, title, description, category, date, location,
  total_seats, available_seats, price, organizer_id,
  created_at, updated_at
`;

interface EventWithOrganizerRow extends EventRecord {
  organizer_name: string;
  organizer_email: string;
}

// Escape ILIKE wildcard special characters
const escapeLikePattern = (value: string): string =>
  value.replace(/[\\%_]/g, (match) => `\\${match}`);

// Insert event with initial seats
export const createEvent = async (
  params: CreateEventParams
): Promise<EventRecord> => {
  const query = `
    INSERT INTO events (
      title, description, category, date, location,
      total_seats, available_seats, price, organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING ${EVENT_COLUMNS};
  `;

  const values = [
    params.title,
    params.description,
    params.category,
    params.date,
    params.location,
    params.total_seats,
    params.price,
    params.organizer_id,
  ];

  const { rows } = await pool.query<EventRecord>(query, values);
  return rows[0]!;
};

// Fetch events with optional search
export const findAllEvents = async (search?: string): Promise<EventRecord[]> => {
  if (search) {
    const query = `
      SELECT ${EVENT_COLUMNS}
      FROM events
      WHERE title ILIKE $1 ESCAPE '\\'
         OR description ILIKE $1 ESCAPE '\\'
      ORDER BY created_at DESC, id DESC;
    `;
    const pattern = `%${escapeLikePattern(search)}%`;
    const { rows } = await pool.query<EventRecord>(query, [pattern]);
    return rows;
  }

  const query = `
    SELECT ${EVENT_COLUMNS}
    FROM events
    ORDER BY created_at DESC, id DESC;
  `;
  const { rows } = await pool.query<EventRecord>(query);
  return rows;
};

// Fetch single event with organizer
export const findEventByIdWithOrganizer = async (
  eventId: number
): Promise<EventWithOrganizer | null> => {
  const query = `
    SELECT
      e.id, e.title, e.description, e.category, e.date, e.location,
      e.total_seats, e.available_seats, e.price, e.organizer_id,
      e.created_at, e.updated_at,
      u.name AS organizer_name,
      u.email AS organizer_email
    FROM events e
    INNER JOIN users u ON u.id = e.organizer_id
    WHERE e.id = $1;
  `;

  const { rows } = await pool.query<EventWithOrganizerRow>(query, [eventId]);
  const row = rows[0];

  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.organizer_id,
      name: row.organizer_name,
      email: row.organizer_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

// Lock event row inside transaction
export const findEventByIdForUpdate = async (
  client: PoolClient,
  eventId: number
): Promise<Pick<EventRecord, 'id' | 'organizer_id' | 'total_seats'> | null> => {
  const query = `
    SELECT id, organizer_id, total_seats
    FROM events
    WHERE id = $1
    FOR UPDATE;
  `;

  const { rows } = await client.query<
    Pick<EventRecord, 'id' | 'organizer_id' | 'total_seats'>
  >(query, [eventId]);

  return rows[0] ?? null;
};

// Sum confirmed tickets for event
export const getConfirmedTicketsCount = async (
  client: PoolClient,
  eventId: number
): Promise<number> => {
  const query = `
    SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
    FROM bookings
    WHERE event_id = $1 AND status = 'confirmed';
  `;

  const { rows } = await client.query<{ sold: number }>(query, [eventId]);
  return rows[0]?.sold ?? 0;
};

// Check existence of confirmed bookings
export const hasConfirmedBookings = async (
  client: PoolClient,
  eventId: number
): Promise<boolean> => {
  const query = `
    SELECT EXISTS (
      SELECT 1
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
    ) AS has_confirmed;
  `;

  const { rows } = await client.query<{ has_confirmed: boolean }>(query, [
    eventId,
  ]);

  return rows[0]?.has_confirmed ?? false;
};

// Build dynamic parameterized update query
export const updateEventById = async (
  client: PoolClient,
  eventId: number,
  fields: UpdateEventFields
): Promise<EventRecord> => {
  const allowedColumns: (keyof UpdateEventFields)[] = [
    'title',
    'description',
    'category',
    'date',
    'location',
    'total_seats',
    'available_seats',
    'price',
  ];

  const setClauses: string[] = [];
  const values: unknown[] = [];

  for (const column of allowedColumns) {
    const value = fields[column];
    if (value !== undefined) {
      values.push(value);
      setClauses.push(`${column} = $${values.length}`);
    }
  }

  values.push(eventId);

  const query = `
    UPDATE events
    SET ${setClauses.join(', ')}
    WHERE id = $${values.length}
    RETURNING ${EVENT_COLUMNS};
  `;

  const { rows } = await client.query<EventRecord>(query, values);
  return rows[0]!;
};

// Delete event row by ID
export const deleteEventById = async (
  client: PoolClient,
  eventId: number
): Promise<void> => {
  await client.query('DELETE FROM events WHERE id = $1;', [eventId]);
};