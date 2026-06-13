import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { CreateReservationInput, UpdateReservationInput } from './reservation.interface';
import { createReservation, getReservationById, getReservations, updateReservation, deleteReservation } from './reservation.service';

export const createReservationHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const reservation = await createReservation(hotelId, req.body as CreateReservationInput);

    return successResponse(res, {
        statusCode: 201,
        message: 'Reservation created successfully',
        data: reservation,
    });
});

export const getReservationsHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const reservations = await getReservations(hotelId);

    return successResponse(res, {
        message: 'Reservations fetched successfully',
        data: reservations,
    });
});

export const getReservationByIdHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const reservation = await getReservationById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Reservation fetched successfully',
        data: reservation,
    });
});

export const updateReservationHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const reservation = await updateReservation(req.params.id as string, hotelId, req.body as UpdateReservationInput);

    return successResponse(res, {
        message: 'Reservation updated successfully',
        data: reservation,
    });
});

export const deleteReservationHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const reservation = await deleteReservation(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Reservation deleted successfully',
        data: reservation,
    });
});
