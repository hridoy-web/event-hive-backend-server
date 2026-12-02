import { pool } from '../../config/db.ts';
import { HTTP_STATUS } from '../../constants/httpStatus.ts';
import { ApiError } from '../../utils/ApiError.ts';
import { createEvent, deleteEventById, findAllEvents, findEventByIdForUpdate, findEventByIdWithOrganizer, getConfirmedTicketsCount, hasConfirmedBookings, updateEventById } from './event.repository.ts';
import type { CreateEventInput, EventRecord, EventWithOrganizer, UpdateEventFields, UpdateEventInput } from './event.types.ts';

// Create event owned by organizer
export const createNewEvent = async (organizerId: number, payload: CreateEventInput): Promise<EventRecord> => {

    return createEvent({
        ...payload,
        organizer_id: organizerId,
    });
};

// Get all events
export const getAllEvents = async (search?: string): Promise<EventRecord[]> => {
    return findAllEvents(search);
};

// get single event with organizer
export const getSingleEvent = async (eventId: number): Promise<EventWithOrganizer> => {
    const event = await findEventByIdWithOrganizer(eventId);

    if (!event) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Event not found');
    }

    return event;
};

// Update event 
export const updateEvent = async (eventId: number, organizerId: number, payload: UpdateEventInput): Promise<EventRecord> => {

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const event = await findEventByIdForUpdate(client, eventId);

        if (!event) {
            throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Event not found');
        }

        if (event.organizer_id !== organizerId) {
            throw new ApiError(
                HTTP_STATUS.FORBIDDEN,
                'You do not have permission to update this event'
            );
        }

        const updateFields: UpdateEventFields = { ...payload };

        if (payload.total_seats !== undefined) {
            const soldTickets = await getConfirmedTicketsCount(client, eventId);
            const recalculatedSeats = payload.total_seats - soldTickets;

            if (recalculatedSeats < 0) {
                throw new ApiError(
                    HTTP_STATUS.BAD_REQUEST,
                    `Total seats cannot be less than confirmed tickets already sold (${soldTickets})`
                );
            }

            updateFields.available_seats = recalculatedSeats;
        }

        const updatedEvent = await updateEventById(client, eventId, updateFields);

        await client.query('COMMIT');
        return updatedEvent;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

// Delete event without confirmed bookings
export const deleteEvent = async (eventId: number, organizerId: number): Promise<void> => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const event = await findEventByIdForUpdate(client, eventId);

        if (!event) {
            throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Event not found');
        }

        if (event.organizer_id !== organizerId) {
            throw new ApiError(
                HTTP_STATUS.FORBIDDEN,
                'You do not have permission to delete this event'
            );
        }

        const confirmedExists = await hasConfirmedBookings(client, eventId);

        if (confirmedExists) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                'Cannot delete an event that has confirmed bookings'
            );
        }

        await deleteEventById(client, eventId);
        await client.query('COMMIT');

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};