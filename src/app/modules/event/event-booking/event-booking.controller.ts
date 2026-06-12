import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { EventBookingListQuery } from './event-booking.interface';
import { eventBookingService } from './event-booking.service';
import type { CancelEventBookingBody, CreateEventBookingBody, UpdateEventBookingBody } from './event-booking.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventBooking = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const booking = await eventBookingService.createEventBooking(hotelId, req.body as CreateEventBookingBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event booking created successfully',
        data: booking,
    });
});

export const getEventBookings = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const bookings = await eventBookingService.getEventBookings(hotelId, req.query as EventBookingListQuery);

    return successResponse(res, {
        message: 'Event bookings fetched successfully',
        data: bookings,
    });
});

export const getUserEventBookings = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const userId = req.user?.id;

    if (!userId) {
        throw new AppError(401, 'User not authenticated');
    }

    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

    const bookings = await eventBookingService.getUserEventBookings(userId, hotelId, page, limit);

    return successResponse(res, {
        message: 'User event bookings fetched successfully',
        data: bookings,
    });
});

export const getEventBookingById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const booking = await eventBookingService.getEventBookingById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event booking fetched successfully',
        data: booking,
    });
});

export const cancelEventBooking = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const booking = await eventBookingService.cancelEventBooking(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event booking cancelled successfully',
        data: booking,
    });
});

export const confirmEventBooking = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const paymentRef = (req.body as CancelEventBookingBody).reason;
    const booking = await eventBookingService.confirmEventBooking(req.params.id as string, hotelId, paymentRef);

    return successResponse(res, {
        message: 'Event booking confirmed successfully',
        data: booking,
    });
});

export const updateEventBookingPaymentStatus = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const booking = await eventBookingService.updateEventBookingPaymentStatus(req.params.id as string, hotelId, req.body as UpdateEventBookingBody);

    return successResponse(res, {
        message: 'Event booking payment status updated successfully',
        data: booking,
    });
});
