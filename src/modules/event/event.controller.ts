import type { Request, Response } from 'express';
import { HTTP_STATUS } from '../../constants/httpStatus.ts';
import { sendResponse } from '../../utils/sendResponse.ts';
import * as eventService from './event.service.ts';
import type { CreateEventInput, EventQueryInput, UpdateEventInput } from './event.types.ts';
import type { IdParam } from '../../validations/common.validation.ts';

// Handle POST /api/v1/events request
export const createEventHandler = async (req: Request, res: Response
): Promise<void> => {

    const organizerId = req.user!.id;
    const payload = req.body as CreateEventInput;

    const event = await eventService.createNewEvent(organizerId, payload);
    sendResponse(res, HTTP_STATUS.CREATED, 'Event created successfully', event);
};

// Handle GET /api/v1/events request
export const getAllEventsHandler = async (req: Request, res: Response
): Promise<void> => {
    const { search } = req.query as unknown as EventQueryInput;

    const events = await eventService.getAllEvents(search);
    sendResponse(res, HTTP_STATUS.OK, 'Events retrieved successfully', events);
};

// Handle GET /api/v1/events/:id request
export const getSingleEventHandler = async (req: Request, res: Response
): Promise<void> => {
    const { id } = req.params as unknown as IdParam;

    const event = await eventService.getSingleEvent(id);
    sendResponse(res, HTTP_STATUS.OK, 'Event retrieved successfully', event);
};

// Handle PATCH /api/v1/events/:id request
export const updateEventHandler = async (req: Request, res: Response
): Promise<void> => {
    const { id } = req.params as unknown as IdParam;
    const organizerId = req.user!.id;
    const payload = req.body as UpdateEventInput;

    const updatedEvent = await eventService.updateEvent(id, organizerId, payload);
    sendResponse(res, HTTP_STATUS.OK, 'Event updated successfully', updatedEvent);
};

// Handle DELETE /api/v1/events/:id request
export const deleteEventHandler = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as unknown as IdParam;
    const organizerId = req.user!.id;

    await eventService.deleteEvent(id, organizerId);
    sendResponse(res, HTTP_STATUS.OK, 'Event deleted successfully', null);
};