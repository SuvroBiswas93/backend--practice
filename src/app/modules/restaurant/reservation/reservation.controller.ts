import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils';
import type { Request, Response } from 'express';
import type { CreateReservationInput, UpdateReservationInput } from './reservation.interface';
import { createReservation, getReservationById, getReservations, updateReservation, deleteReservation } from './reservation.service';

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

export const getReservationsHandler = async (req: Request, res: Response) => {
    try {
        const reservations = await getReservations();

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

export const deleteReservationHandler = async (req: Request, res: Response) => {
    try {
        const reservation = await deleteReservation(req.params.id as string);

        return successResponse(res, {
            message: 'Reservation deleted successfully',
            data: reservation,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

