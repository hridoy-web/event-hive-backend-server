import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.ts';
import { authenticate, authorize } from '../../middlewares/auth.middleware.ts';
import { createEventHandler, deleteEventHandler, getAllEventsHandler, getSingleEventHandler, updateEventHandler } from './event.controller.ts';
import { idParamSchema } from '../../validations/common.validation.ts';
import { createEventSchema, eventQuerySchema, updateEventSchema } from './event.validation.ts';

const eventRouter = Router();

// GET all events
eventRouter.get('/', validate(eventQuerySchema, 'query'), getAllEventsHandler);

// get single events
eventRouter.get('/:id', validate(idParamSchema, 'params'), getSingleEventHandler);

// Organizer create event
eventRouter.post('/', authenticate, authorize('organizer'), validate(createEventSchema), createEventHandler);

// single event update
eventRouter.patch('/:id', authenticate, authorize('organizer'), validate(idParamSchema, 'params'), validate(updateEventSchema), updateEventHandler);

// delete event
eventRouter.delete('/:id', authenticate, authorize('organizer'), validate(idParamSchema, 'params'), deleteEventHandler);

export default eventRouter;