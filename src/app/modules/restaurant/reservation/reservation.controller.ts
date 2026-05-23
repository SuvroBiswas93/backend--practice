import type { Request, Response } from 'express';
import { createReservation, getReservationsByOutlet, getReservationById, updateReservation } from './reservation.service';
import type { CreateReservationInput, UpdateReservationInput } from './reservation.interface';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

export const createReservationHandler = async (req: Request, res: Response) => {
    try {
        const reservation = await createReservation(req.body as CreateReservationInput);

        return successResponse(res, {
            statusCode: 201,
            message: 'Reservation created successfully',
            data: reservation,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getReservationsByOutletHandler = async (req: Request, res: Response) => {
    try {
        const reservations = await getReservationsByOutlet(req.params.outletId as string);

        return successResponse(res, {
            message: 'Reservations fetched successfully',
            data: reservations,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getReservationByIdHandler = async (req: Request, res: Response) => {
    try {
        const reservation = await getReservationById(req.params.id as string);

        if (!reservation) {
            return errorResponse({ res, statusCode: 404, message: 'Reservation not found' });
        }

        return successResponse(res, {
            message: 'Reservation fetched successfully',
            data: reservation,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateReservationHandler = async (req: Request, res: Response) => {
    try {
        const reservation = await updateReservation(req.params.id as string, req.body as UpdateReservationInput);

        return successResponse(res, {
            message: 'Reservation updated successfully',
            data: reservation,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
