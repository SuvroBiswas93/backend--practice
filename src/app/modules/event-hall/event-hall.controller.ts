import type { Request, Response } from 'express';
import { eventHallService } from './event-hall.service';
import {
    createEventHallSchema,
    eventHallAvailabilityQuerySchema,
    eventHallIdSchema,
    eventHallListQuerySchema,
    eventHallSlugSchema,
    updateEventHallSchema,
} from './event-hall.validation';

export const createEventHall = async (req: Request, res: Response) => {
    try {
        const bodyResult = createEventHallSchema.safeParse(req.body);

        if (!bodyResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event hall data',
                errors: bodyResult.error.flatten(),
            });
        }

        const hall = await eventHallService.createEventHall(bodyResult.data);

        return res.status(201).json({
            success: true,
            message: 'Event hall created successfully',
            data: hall,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const getEventHalls = async (req: Request, res: Response) => {
    try {
        const queryResult = eventHallListQuerySchema.safeParse(req.query);

        if (!queryResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event hall query',
                errors: queryResult.error.flatten(),
            });
        }

        const halls = await eventHallService.getEventHalls(queryResult.data);

        return res.status(200).json({
            success: true,
            message: 'Event halls fetched successfully',
            data: halls,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const getEventHallBySlug = async (req: Request, res: Response) => {
    try {
        const paramsResult = eventHallSlugSchema.safeParse(req.params);
        const hotelId = typeof req.query.hotelId === 'string' ? req.query.hotelId : undefined;

        if (!paramsResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event hall slug',
                errors: paramsResult.error.flatten(),
            });
        }

        const hall = await eventHallService.getEventHallBySlug(paramsResult.data.slug, hotelId);

        if (!hall) {
            return res.status(404).json({
                success: false,
                message: 'Event hall not found',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Event hall fetched successfully',
            data: hall,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const updateEventHall = async (req: Request, res: Response) => {
    try {
        const paramsResult = eventHallIdSchema.safeParse(req.params);
        const bodyResult = updateEventHallSchema.safeParse(req.body);

        if (!paramsResult.success || !bodyResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event hall update data',
                errors: {
                    params: paramsResult.success ? undefined : paramsResult.error.flatten(),
                    body: bodyResult.success ? undefined : bodyResult.error.flatten(),
                },
            });
        }

        const hall = await eventHallService.updateEventHall(paramsResult.data.id, bodyResult.data);

        return res.status(200).json({
            success: true,
            message: 'Event hall updated successfully',
            data: hall,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const deleteEventHall = async (req: Request, res: Response) => {
    try {
        const paramsResult = eventHallIdSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event hall id',
                errors: paramsResult.error.flatten(),
            });
        }

        await eventHallService.deleteEventHall(paramsResult.data.id);

        return res.status(200).json({
            success: true,
            message: 'Event hall deleted successfully',
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const getEventHallAvailability = async (req: Request, res: Response) => {
    try {
        const paramsResult = eventHallIdSchema.safeParse(req.params);
        const queryResult = eventHallAvailabilityQuerySchema.safeParse(req.query);

        if (!paramsResult.success || !queryResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event hall availability query',
                errors: {
                    params: paramsResult.success ? undefined : paramsResult.error.flatten(),
                    query: queryResult.success ? undefined : queryResult.error.flatten(),
                },
            });
        }

        const availability = await eventHallService.getEventHallAvailability(paramsResult.data.id, queryResult.data);

        return res.status(200).json({
            success: true,
            message: 'Event hall availability fetched successfully',
            data: availability,
        });
    } catch (error: any) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
