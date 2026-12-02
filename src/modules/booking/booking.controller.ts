import type { Request, Response } from 'express';
import { HTTP_STATUS } from '../../constants/httpStatus.ts';
import { sendResponse } from '../../utils/sendResponse.ts';
import type { IdParam } from '../../validations/common.validation.ts';
import * as bookingService from './booking.service.ts';
import type { CreateBookingInput } from './booking.types.ts';

// Handle POST /api/v1/bookings request
export const createBookingHandler = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const payload = req.body as CreateBookingInput;

    const booking = await bookingService.bookEventTickets(userId, payload);
    sendResponse(
        res,
        HTTP_STATUS.CREATED,
        'Tickets booked successfully',
        booking
    );
};

// Handle GET /api/v1/bookings request
export const getUserBookingsHandler = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;

    const bookings = await bookingService.getUserBookings(userId);

    sendResponse(
        res,
        HTTP_STATUS.OK,
        'Bookings retrieved successfully',
        bookings
    );
};

// Handle PATCH /api/v1/bookings/:id/cancel request
export const cancelBookingHandler = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as unknown as IdParam;
    const userId = req.user!.id;

    const booking = await bookingService.cancelUserBooking(id, userId);
    sendResponse(res, HTTP_STATUS.OK, 'Booking cancelled successfully', booking);
};