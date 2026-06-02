import type { Request, Response } from 'express';
import { eventService } from '../event.service';
import type { EventListQuery } from './event.interface';
import type { CreateEventBody, UpdateEventBody } from './event.validation';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

export const createEvent = async (req: Request, res: Response) => {
    try {
        const event = await eventService.createEvent(req.body as CreateEventBody);

        return successResponse(res, {
            statusCode: 201,
            message: 'Event created successfully',
            data: event,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEvents = async (req: Request, res: Response) => {
    try {
        const events = await eventService.getEvents(req.query as EventListQuery);

        return successResponse(res, {
            message: 'Events fetched successfully',
            data: events,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getLiveEvents = async (_req: Request, res: Response) => {
    try {
        const events = await eventService.getLiveEvents();

        return successResponse(res, {
            message: 'Live events fetched successfully',
            data: events,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventBySlug = async (req: Request, res: Response) => {
    try {
        const event = await eventService.getEventBySlug(req.params.slug as string);

        if (!event) {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event not found',
            });
        }

        return successResponse(res, {
            message: 'Event fetched successfully',
            data: event,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateEvent = async (req: Request, res: Response) => {
    try {
        const event = await eventService.updateEvent(req.params.id as string, req.body as UpdateEventBody);

        return successResponse(res, {
            message: 'Event updated successfully',
            data: event,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const deleteEvent = async (req: Request, res: Response) => {
    try {
        await eventService.deleteEvent(req.params.id as string);

        return successResponse(res, {
            message: 'Event deleted successfully',
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const approveEvent = async (req: Request, res: Response) => {
    return updateEventStatus(req, res, eventService.approveEvent, 'Event approved successfully');
};

export const publishEvent = async (req: Request, res: Response) => {
    return updateEventStatus(req, res, eventService.publishEvent, 'Event published successfully');
};

export const archiveEvent = async (req: Request, res: Response) => {
    return updateEventStatus(req, res, eventService.archiveEvent, 'Event archived successfully');
};

const updateEventStatus = async (
    req: Request,
    res: Response,
    handler: (eventId: string) => Promise<unknown>,
    successMessage: string
) => {
    try {
        const event = await handler(req.params.id as string);

        return successResponse(res, {
            message: successMessage,
            data: event,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
