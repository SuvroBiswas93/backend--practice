import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils';
import type { Request, Response } from 'express';
import type { ReservationServiceListQuery } from './reservation-service.interface';
import { reservationServiceService } from './reservation-service.service';
import type { CreateReservationServiceBody, UpdateReservationServiceBody } from './reservation-service.validation';

// ─── Get All Reservation Services ─────────────────────────────────────────────

export const getReservationServices = async (req: Request, res: Response) => {
    try {
        const result = await reservationServiceService.getReservationServices({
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
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// ─── Get Reservation Service by ID ────────────────────────────────────────────

export const getReservationServiceById = async (req: Request, res: Response) => {
    try {
        const service = await reservationServiceService.getReservationServiceById(req.params.id as string);

        if (!service) {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Reservation service not found',
            });
        }

        return successResponse(res, {
            message: 'Reservation service fetched successfully',
            data: service,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// ─── Create Reservation Service ──────────────────────────────────────────────

export const createReservationService = async (req: Request, res: Response) => {
    try {
        const service = await reservationServiceService.createReservationService(
            req.body as CreateReservationServiceBody,
        );

        return successResponse(res, {
            message: 'Reservation service created successfully',
            data: service,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// ─── Update Reservation Service ──────────────────────────────────────────────

export const updateReservationService = async (req: Request, res: Response) => {
    try {
        const service = await reservationServiceService.updateReservationService(
            req.params.id as string,
            req.body as UpdateReservationServiceBody,
        );

        return successResponse(res, {
            message: 'Reservation service updated successfully',
            data: service,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// ─── Delete Reservation Service ──────────────────────────────────────────────

export const deleteReservationService = async (req: Request, res: Response) => {
    try {
        await reservationServiceService.deleteReservationService(req.params.id as string);

        return successResponse(res, {
            message: 'Reservation service deleted successfully',
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
