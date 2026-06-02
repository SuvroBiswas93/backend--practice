import type { Request, Response } from 'express';
import { eventHallService } from './event-hall.service';
import type {
    CreateEventHallBody,
    EventHallAvailabilityQueryParams,
    EventHallListQueryParams,
    EventHallSlugQueryParams,
    UpdateEventHallBody,
} from './event-hall.validation';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

export const createEventHall = async (req: Request, res: Response) => {
    try {
        const hall = await eventHallService.createEventHall(req.body as CreateEventHallBody);

        return successResponse(res, {
            statusCode: 201,
            message: 'Event hall created successfully',
            data: hall,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventHalls = async (req: Request, res: Response) => {
    try {
        const halls = await eventHallService.getEventHalls(req.query as EventHallListQueryParams);

        return successResponse(res, {
            message: 'Event halls fetched successfully',
            data: halls,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventHallBySlug = async (req: Request, res: Response) => {
    try {
        const query = req.query as EventHallSlugQueryParams;
        const hall = await eventHallService.getEventHallBySlug(req.params.slug as string, query.hotelId);

        if (!hall) {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event hall not found',
            });
        }

        return successResponse(res, {
            message: 'Event hall fetched successfully',
            data: hall,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateEventHall = async (req: Request, res: Response) => {
    try {
        const hall = await eventHallService.updateEventHall(req.params.id as string, req.body as UpdateEventHallBody);

        return successResponse(res, {
            message: 'Event hall updated successfully',
            data: hall,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const deleteEventHall = async (req: Request, res: Response) => {
    try {
        await eventHallService.deleteEventHall(req.params.id as string);

        return successResponse(res, {
            message: 'Event hall deleted successfully',
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventHallAvailability = async (req: Request, res: Response) => {
    try {
        const availability = await eventHallService.getEventHallAvailability(
            req.params.id as string,
            req.query as unknown as EventHallAvailabilityQueryParams,
        );

        return successResponse(res, {
            message: 'Event hall availability fetched successfully',
            data: availability,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
