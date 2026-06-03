import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils/errorResponse';
import type { Request, Response } from 'express';
import { eventStatusService } from './event-status.service';
import type { CreateEventStatusBody, EventStatusListQueryParams, UpdateEventStatusBody } from './event-status.validation';

export const createEventStatus = async (req: Request, res: Response) => {
    try {
        const eventStatus = await eventStatusService.createEventStatus(req.body as CreateEventStatusBody);

        return successResponse(res, {
            statusCode: 201,
            message: 'Event status created successfully',
            data: eventStatus,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventStatuses = async (req: Request, res: Response) => {
    try {
        const eventStatuses = await eventStatusService.getEventStatuses(req.query as EventStatusListQueryParams);

        return successResponse(res, {
            message: 'Event statuses fetched successfully',
            data: eventStatuses,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventStatusById = async (req: Request, res: Response) => {
    try {
        const eventStatus = await eventStatusService.getEventStatusById(req.params.id as string);

        return successResponse(res, {
            message: 'Event status fetched successfully',
            data: eventStatus,
        });
    } catch (error: any) {
        if (error.message === 'Event status not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event status not found',
            });
        }
        return errorResponse({ res, message: error.message });
    }
};

export const updateEventStatus = async (req: Request, res: Response) => {
    try {
        const eventStatus = await eventStatusService.updateEventStatus(req.params.id as string, req.body as UpdateEventStatusBody);

        return successResponse(res, {
            message: 'Event status updated successfully',
            data: eventStatus,
        });
    } catch (error: any) {
        if (error.message === 'Event status not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event status not found',
            });
        }
        return errorResponse({ res, message: error.message });
    }
};

export const deleteEventStatus = async (req: Request, res: Response) => {
    try {
        await eventStatusService.deleteEventStatus(req.params.id as string);

        return successResponse(res, {
            message: 'Event status deleted successfully',
        });
    } catch (error: any) {
        if (error.message === 'Event status not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event status not found',
            });
        }
        return errorResponse({ res, message: error.message });
    }
};
