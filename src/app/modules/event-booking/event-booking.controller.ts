import type { Request, Response } from 'express';
import { eventBookingService } from './event-booking.service';
import type { EventBookingListQuery } from './event-booking.interface';
import type { CreateEventBookingBody, UpdateEventBookingBody, CancelEventBookingBody } from './event-booking.validation';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

export const createEventBooking = async (req: Request, res: Response) => {
    try {
        const booking = await eventBookingService.createEventBooking(req.body as CreateEventBookingBody);

        return successResponse(res, {
            statusCode: 201,
            message: 'Event booking created successfully',
            data: booking,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventBookings = async (req: Request, res: Response) => {
    try {
        const bookings = await eventBookingService.getEventBookings(req.query as EventBookingListQuery);

        return successResponse(res, {
            message: 'Event bookings fetched successfully',
            data: bookings,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getUserEventBookings = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return errorResponse({
                res,
                statusCode: 401,
                message: 'User not authenticated',
            });
        }

        const page = req.query.page ? parseInt(req.query.page as string) : 1;
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

        const bookings = await eventBookingService.getUserEventBookings(userId, page, limit);

        return successResponse(res, {
            message: 'User event bookings fetched successfully',
            data: bookings,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getEventBookingById = async (req: Request, res: Response) => {
    try {
        const booking = await eventBookingService.getEventBookingById(req.params.id as string);

        return successResponse(res, {
            message: 'Event booking fetched successfully',
            data: booking,
        });
    } catch (error: any) {
        if (error.message === 'Booking not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event booking not found',
            });
        }
        return errorResponse({ res, message: error.message });
    }
};

export const cancelEventBooking = async (req: Request, res: Response) => {
    try {
        const booking = await eventBookingService.cancelEventBooking(req.params.id as string);

        return successResponse(res, {
            message: 'Event booking cancelled successfully',
            data: booking,
        });
    } catch (error: any) {
        if (error.message === 'Booking not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event booking not found',
            });
        }
        if (error.message.includes('already cancelled')) {
            return errorResponse({
                res,
                statusCode: 400,
                message: error.message,
            });
        }
        return errorResponse({ res, message: error.message });
    }
};

export const confirmEventBooking = async (req: Request, res: Response) => {
    try {
        const paymentRef = (req.body as CancelEventBookingBody).reason; // Using reason as reference for now
        const booking = await eventBookingService.confirmEventBooking(req.params.id as string, paymentRef);

        return successResponse(res, {
            message: 'Event booking confirmed successfully',
            data: booking,
        });
    } catch (error: any) {
        if (error.message === 'Booking not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event booking not found',
            });
        }
        if (error.message.includes('already confirmed')) {
            return errorResponse({
                res,
                statusCode: 400,
                message: error.message,
            });
        }
        return errorResponse({ res, message: error.message });
    }
};

export const updateEventBookingPaymentStatus = async (req: Request, res: Response) => {
    try {
        const booking = await eventBookingService.updateEventBookingPaymentStatus(req.params.id as string, req.body as UpdateEventBookingBody);

        return successResponse(res, {
            message: 'Event booking payment status updated successfully',
            data: booking,
        });
    } catch (error: any) {
        if (error.message === 'Booking not found') {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Event booking not found',
            });
        }
        return errorResponse({ res, message: error.message });
    }
};
