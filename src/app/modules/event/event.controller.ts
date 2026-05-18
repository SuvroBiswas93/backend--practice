import type { Request, Response } from 'express';
import { eventService } from './event.service';
import { createEventSchema, eventIdSchema, eventListQuerySchema, eventSlugSchema, updateEventSchema } from './event.validation';

export const createEvent = async (req: Request, res: Response) => {
    try {
        const bodyResult = createEventSchema.safeParse(req.body);

        if (!bodyResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event data',
                errors: bodyResult.error.flatten(),
            });
        }

        const event = await eventService.createEvent(bodyResult.data);

        return res.status(201).json({
            success: true,
            message: 'Event created successfully',
            data: event,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const getEvents = async (req: Request, res: Response) => {
    try {
        const queryResult = eventListQuerySchema.safeParse(req.query);

        if (!queryResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event query',
                errors: queryResult.error.flatten(),
            });
        }

        const events = await eventService.getEvents(queryResult.data);

        return res.status(200).json({
            success: true,
            message: 'Events fetched successfully',
            data: events,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const getLiveEvents = async (_req: Request, res: Response) => {
    try {
        const events = await eventService.getLiveEvents();

        return res.status(200).json({
            success: true,
            message: 'Live events fetched successfully',
            data: events,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const getEventBySlug = async (req: Request, res: Response) => {
    try {
        const paramsResult = eventSlugSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event slug',
                errors: paramsResult.error.flatten(),
            });
        }

        const event = await eventService.getEventBySlug(paramsResult.data.slug);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Event fetched successfully',
            data: event,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const updateEvent = async (req: Request, res: Response) => {
    try {
        const paramsResult = eventIdSchema.safeParse(req.params);
        const bodyResult = updateEventSchema.safeParse(req.body);

        if (!paramsResult.success || !bodyResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event update data',
                errors: {
                    params: paramsResult.success ? undefined : paramsResult.error.flatten(),
                    body: bodyResult.success ? undefined : bodyResult.error.flatten(),
                },
            });
        }

        const event = await eventService.updateEvent(paramsResult.data.id, bodyResult.data);

        return res.status(200).json({
            success: true,
            message: 'Event updated successfully',
            data: event,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const deleteEvent = async (req: Request, res: Response) => {
    try {
        const paramsResult = eventIdSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event id',
                errors: paramsResult.error.flatten(),
            });
        }

        await eventService.deleteEvent(paramsResult.data.id);

        return res.status(200).json({
            success: true,
            message: 'Event deleted successfully',
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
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
        const paramsResult = eventIdSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event id',
                errors: paramsResult.error.flatten(),
            });
        }

        const event = await handler(paramsResult.data.id);

        return res.status(200).json({
            success: true,
            message: successMessage,
            data: event,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
