import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware.ts';
import { validate } from '../../middlewares/validate.middleware.ts';
import { idParamSchema } from '../../validations/common.validation.ts';
import { cancelBookingHandler, createBookingHandler, getUserBookingsHandler } from './booking.controller.ts';
import { createBookingSchema } from './booking.validation.ts';

const bookingRouter = Router();

// Protect all booking module endpoints
bookingRouter.use(authenticate);

// Booking request
bookingRouter.post('/', validate(createBookingSchema), createBookingHandler);

// Get user bookings
bookingRouter.get('/', getUserBookingsHandler);

// Booking cancel
bookingRouter.patch('/:id/cancel', validate(idParamSchema, 'params'), cancelBookingHandler);

export default bookingRouter;