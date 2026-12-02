import { pool } from '../../config/db.ts';
import { HTTP_STATUS } from '../../constants/httpStatus.ts';
import { ApiError } from '../../utils/ApiError.ts';
import { findBookingsByUserId, insertBooking, lockBookingById, lockEventForBooking, markBookingCancelled, updateEventAvailableSeats, } from './booking.repository.ts';
import type { BookingRecord, CreateBookingInput, UserBookingItem, } from './booking.types.ts';

// Calculate exact total price
const calculateTotalPrice = (unitPrice: string, tickets: number): string => {
    const priceInCents = Math.round(Number(unitPrice) * 100);

    if (Number.isNaN(priceInCents)) {
        throw new ApiError(
            HTTP_STATUS.INTERNAL_SERVER_ERROR,
            'Invalid event ticket price'
        );
    }

    return ((priceInCents * tickets) / 100).toFixed(2);
};

// Book event tickets atomically
export const bookEventTickets = async (userId: number, payload: CreateBookingInput): Promise<BookingRecord> => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const event = await lockEventForBooking(client, payload.event_id);

        if (!event) {
            throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Event not found');
        }

        if (event.organizer_id === userId) {
            throw new ApiError(
                HTTP_STATUS.FORBIDDEN,
                'Organizers cannot book tickets for their own events'
            );
        }

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                'Cannot book tickets for an event that has already passed'
            );
        }

        if (event.available_seats < payload.tickets_booked) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                'Insufficient available seats for this event'
            );
        }

        const totalPrice = calculateTotalPrice(event.price, payload.tickets_booked);

        await updateEventAvailableSeats(
            client,
            event.id,
            -payload.tickets_booked
        );

        const booking = await insertBooking(client, {
            event_id: event.id,
            attendee_id: userId,
            tickets_booked: payload.tickets_booked,
            total_price: totalPrice,
        });

        await client.query('COMMIT');
        return booking;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

// Get authenticated user booking history
export const getUserBookings = async (userId: number): Promise<UserBookingItem[]> => {
    return findBookingsByUserId(userId);
};

// Cancel booking and restore seats
export const cancelUserBooking = async (bookingId: number, userId: number): Promise<BookingRecord> => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const booking = await lockBookingById(client, bookingId);

        if (!booking) {
            throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Booking not found');
        }

        if (booking.attendee_id !== userId) {
            throw new ApiError(
                HTTP_STATUS.FORBIDDEN,
                'You do not have permission to cancel this booking'
            );
        }

        if (booking.status === 'cancelled') {
            throw new ApiError(
                HTTP_STATUS.CONFLICT,
                'Booking is already cancelled'
            );
        }

        const event = await lockEventForBooking(client, booking.event_id);

        if (!event) {
            throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Event not found');
        }

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                'Cannot cancel a booking for an event that has already passed'
            );
        }

        await updateEventAvailableSeats(
            client,
            booking.event_id,
            booking.tickets_booked
        );

        const cancelledBooking = await markBookingCancelled(client, booking.id);

        await client.query('COMMIT');
        return cancelledBooking;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};