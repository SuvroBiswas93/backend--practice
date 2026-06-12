import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { ReservationServiceListQuery } from './reservation-service.interface';
import { reservationServiceService } from './reservation-service.service';
import type { CreateReservationServiceBody, UpdateReservationServiceBody } from './reservation-service.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const getReservationServices = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const result = await reservationServiceService.getReservationServices(hotelId ?? null, {
        ...(req.query as ReservationServiceListQuery),
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        search: req.query.search as string | undefined,
        reservationId: req.query.reservationId as string | undefined,
        serviceId: req.query.serviceId as string | undefined,
    });

    return successResponse(res, {
        message: 'Reservation services fetched successfully',
        data: result.data,
        meta: {
            page: result.pagination.page,
            limit: result.pagination.limit,
            total: result.pagination.total,
            totalPage: result.pagination.totalPages,
        },
    });
});

export const getReservationServiceById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const service = await reservationServiceService.getReservationServiceById(req.params.id as string, hotelId ?? null);

    if (!service) {
        throw new AppError(404, 'Reservation service not found');
    }

    return successResponse(res, {
        message: 'Reservation service fetched successfully',
        data: service,
    });
});

export const createReservationService = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const service = await reservationServiceService.createReservationService(hotelId, req.body as CreateReservationServiceBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Reservation service created successfully',
        data: service,
    });
});

export const updateReservationService = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const service = await reservationServiceService.updateReservationService(req.params.id as string, hotelId ?? null, req.body as UpdateReservationServiceBody);

    return successResponse(res, {
        message: 'Reservation service updated successfully',
        data: service,
    });
});

export const deleteReservationService = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    await reservationServiceService.deleteReservationService(req.params.id as string, hotelId ?? null);

    return successResponse(res, {
        message: 'Reservation service deleted successfully',
    });
});
