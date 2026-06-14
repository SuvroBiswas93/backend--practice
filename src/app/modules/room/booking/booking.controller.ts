import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { RoomBookingListQuery } from './booking.interface';
import { roomBookingService } from './booking.service';
import type { CancelRoomBookingBody, CreateRoomBookingBody, UpdateRoomBookingBody } from './booking.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createRoomBooking = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const booking = await roomBookingService.createRoomBooking(hotelId, req.body as CreateRoomBookingBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Room booking created successfully',
        data: booking,
    });
});

export const getRoomBookings = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const bookings = await roomBookingService.getRoomBookings(hotelId, req.query as RoomBookingListQuery);

    return successResponse(res, {
        message: 'Room bookings fetched successfully',
        data: bookings,
    });
});

export const getRoomBookingById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const booking = await roomBookingService.getRoomBookingById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Room booking fetched successfully',
        data: booking,
    });
});

export const cancelRoomBooking = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const booking = await roomBookingService.cancelRoomBooking(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Room booking cancelled successfully',
        data: booking,
    });
});

export const confirmRoomBooking = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const booking = await roomBookingService.confirmRoomBooking(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Room booking confirmed successfully',
        data: booking,
    });
});

export const updateRoomBookingPaymentStatus = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const booking = await roomBookingService.updateRoomBookingPaymentStatus(req.params.id as string, hotelId, req.body as UpdateRoomBookingBody);

    return successResponse(res, {
        message: 'Room booking payment status updated successfully',
        data: booking,
    });
});
