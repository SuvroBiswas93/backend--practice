import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils';
import type { Request, Response } from 'express';
import type { ReservationListQuery } from './reservation.interface';
import { reservationService } from './reservation.service';
import type { UpdateReservationBody, UpdateReservationStatusBody } from './reservation.validation';

// ─── Get All Reservations ─────────────────────────────────────────────────────

export const getReservations = async (req: Request, res: Response) => {
    try {
        const result = await reservationService.getReservations({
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
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// ─── Get Reservation by ID ────────────────────────────────────────────────────

export const getReservationById = async (req: Request, res: Response) => {
    console.log("RESERVATION HIT")
    try {
        const reservation = await reservationService.getReservationById(req.params.id as string);

        if (!reservation) {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Reservation not found',
            });
        }

        return successResponse(res, {
            message: 'Reservation fetched successfully',
            data: reservation,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// ─── Update Reservation ───────────────────────────────────────────────────────

export const updateReservation = async (req: Request, res: Response) => {
    try {
        const reservation = await reservationService.updateReservation(
            req.params.id as string,
            req.body as UpdateReservationBody,
        );

        return successResponse(res, {
            message: 'Reservation updated successfully',
            data: reservation,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// ─── Update Reservation Status ────────────────────────────────────────────────

export const updateReservationStatus = async (req: Request, res: Response) => {
    try {
        const reservation = await reservationService.updateReservationStatus(
            req.params.id as string,
            req.body as UpdateReservationStatusBody,
        );

        return successResponse(res, {
            message: 'Reservation status updated successfully',
            data: reservation,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// ─── Soft Delete Reservation ──────────────────────────────────────────────────

export const deleteReservation = async (req: Request, res: Response) => {
    try {
        await reservationService.deleteReservation(req.params.id as string);

        return successResponse(res, {
            message: 'Reservation deleted successfully',
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
