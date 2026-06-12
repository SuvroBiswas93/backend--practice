import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { ReservationListQuery } from './reservation.interface';
import { reservationService } from './reservation.service';
import type { UpdateReservationBody, UpdateReservationStatusBody } from './reservation.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const getReservations = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const result = await reservationService.getReservations(hotelId ?? null, {
        ...(req.query as ReservationListQuery),
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        search: req.query.search as string | undefined,
        status: req.query.status as string | undefined,
        guestId: req.query.guestId as string | undefined,
    });

    return successResponse(res, {
        message: 'Reservations fetched successfully',
        data: result.data,
        meta: {
            page: result.pagination.page,
            limit: result.pagination.limit,
            total: result.pagination.total,
            totalPage: result.pagination.totalPages,
        },
    });
});

export const getReservationById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const reservation = await reservationService.getReservationById(req.params.id as string, hotelId ?? null);

    if (!reservation) {
        throw new AppError(404, 'Reservation not found');
    }

    return successResponse(res, {
        message: 'Reservation fetched successfully',
        data: reservation,
    });
});

export const updateReservation = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const reservation = await reservationService.updateReservation(req.params.id as string, hotelId ?? null, req.body as UpdateReservationBody);

    return successResponse(res, {
        message: 'Reservation updated successfully',
        data: reservation,
    });
});

export const updateReservationStatus = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const reservation = await reservationService.updateReservationStatus(req.params.id as string, hotelId ?? null, req.body as UpdateReservationStatusBody);

    return successResponse(res, {
        message: 'Reservation status updated successfully',
        data: reservation,
    });
});

export const deleteReservation = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    await reservationService.deleteReservation(req.params.id as string, hotelId ?? null);

    return successResponse(res, {
        message: 'Reservation deleted successfully',
    });
});
