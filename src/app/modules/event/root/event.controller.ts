import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { EventListQuery } from './event.interface';
import { eventService } from './event.service';
import type { CreateEventBody, UpdateEventBody } from './event.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEvent = asyncHandler(async (req: Request, res: Response) => {
    const event = await eventService.createEvent(req.body as CreateEventBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event created successfully',
        data: event,
    });
});

export const getEvents = asyncHandler(async (req: Request, res: Response) => {
    const events = await eventService.getEvents(req.query as EventListQuery);

    return successResponse(res, {
        message: 'Events fetched successfully',
        data: events,
    });
});

export const getLiveEvents = asyncHandler(async (_req: Request, res: Response) => {
    const events = await eventService.getLiveEvents();

    return successResponse(res, {
        message: 'Live events fetched successfully',
        data: events,
    });
});

export const getEventBySlug = asyncHandler(async (req: Request, res: Response) => {
    const event = await eventService.getEventBySlug(req.params.slug as string);

    if (!event) {
        throw new AppError(404, 'Event not found');
    }

    return successResponse(res, {
        message: 'Event fetched successfully',
        data: event,
    });
});

export const updateEvent = asyncHandler(async (req: Request, res: Response) => {
    const event = await eventService.updateEvent(req.params.id as string, req.body as UpdateEventBody);

    return successResponse(res, {
        message: 'Event updated successfully',
        data: event,
    });
});

export const deleteEvent = asyncHandler(async (req: Request, res: Response) => {
    await eventService.deleteEvent(req.params.id as string);

    return successResponse(res, {
        message: 'Event deleted successfully',
    });
});

export const approveEvent = asyncHandler(async (req: Request, res: Response) => {
    const event = await eventService.approveEvent(req.params.id as string);

    return successResponse(res, {
        message: 'Event approved successfully',
        data: event,
    });
});

export const publishEvent = asyncHandler(async (req: Request, res: Response) => {
    const event = await eventService.publishEvent(req.params.id as string);

    return successResponse(res, {
        message: 'Event published successfully',
        data: event,
    });
});

export const archiveEvent = asyncHandler(async (req: Request, res: Response) => {
    const event = await eventService.archiveEvent(req.params.id as string);

    return successResponse(res, {
        message: 'Event archived successfully',
        data: event,
    });
});
