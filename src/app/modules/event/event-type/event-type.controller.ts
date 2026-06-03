import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils/errorResponse';
import type { Request, Response } from 'express';
import { eventTypeService } from './event-type.service';
import type { CreateEventTypeBody, EventTypeListQueryParams, UpdateEventTypeBody } from './event-type.validation';

export const createEventType = async (req: Request, res: Response) => {
    try {
        const eventType = await eventTypeService.createEventType(req.body as CreateEventTypeBody);

        return successResponse(res, {
            statusCode: 201,
            message: 'Event type created successfully',
            data: eventType,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventTypes = async (req: Request, res: Response) => {
    try {
        const eventTypes = await eventTypeService.getEventTypes(req.query as EventTypeListQueryParams);

        return successResponse(res, {
            message: 'Event types fetched successfully',
            data: eventTypes,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventTypeById = async (req: Request, res: Response) => {
    try {
        const eventType = await eventTypeService.getEventTypeById(req.params.id as string);

        return successResponse(res, {
            message: 'Event type fetched successfully',
            data: eventType,
        });
    } catch (error: any) {
        if (error.message === 'Event type not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event type not found',
            });
        }
        return errorResponse({ res, message: error.message });
    }
};

export const updateEventType = async (req: Request, res: Response) => {
    try {
        const eventType = await eventTypeService.updateEventType(req.params.id as string, req.body as UpdateEventTypeBody);

        return successResponse(res, {
            message: 'Event type updated successfully',
            data: eventType,
        });
    } catch (error: any) {
        if (error.message === 'Event type not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event type not found',
            });
        }
        return errorResponse({ res, message: error.message });
    }
};

export const deleteEventType = async (req: Request, res: Response) => {
    try {
        await eventTypeService.deleteEventType(req.params.id as string);

        return successResponse(res, {
            message: 'Event type deleted successfully',
        });
    } catch (error: any) {
        if (error.message === 'Event type not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event type not found',
            });
        }
        return errorResponse({ res, message: error.message });
    }
};
