import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { successResponse } from '@utils/successResponse';
import { reservationService } from './reservation.service';

import type {
    CreateReservationInput,
    UpdateReservationInput,
    CancelReservationInput,
    CheckInInput,
    CheckOutInput,
    ListReservationsQuery,
} from './reservation.validation';

class ReservationController {
    /**
     * POST /api/v1/hotels/:hotelId/reservations
     * Public (guest booking) or Staff (walk-in / phone booking).
     */
    async create(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = req.params['hotelId'] as string;
            const createdBy = (req as any).user?.id || 'GUEST';
            const body = req.body as CreateReservationInput;

            const reservation = await reservationService.create(hotelId, body, createdBy);
            successResponse(res, {
                statusCode: StatusCodes.CREATED,
                message: 'Reservation created successfully',
                data: reservation,
            });
        } catch (err) {
            next(err);
        }
    }

    /**
     * GET /api/v1/hotels/:hotelId/reservations
     * Staff only. Paginated & filtered reservation list.
     */
    async list(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = req.params['hotelId'] as string;
            const query = req.query as unknown as ListReservationsQuery;

            const { total, items } = await reservationService.list(hotelId, query);

            successResponse(res, {
                statusCode: StatusCodes.OK,
                message: 'Reservations fetched',
                data: { total, items, page: query.page, limit: query.limit },
            });
        } catch (err) {
            next(err);
        }
    }

    /**
     * GET /api/v1/hotels/:hotelId/reservations/:id
     * Staff only. Full reservation detail.
     */
    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = req.params['hotelId'] as string;
            const id = req.params['id'] as string;

            const reservation = await reservationService.getById(id, hotelId);
            successResponse(res, {
                statusCode: StatusCodes.OK,
                message: 'Reservation fetched',
                data: reservation,
            });
        } catch (err) {
            next(err);
        }
    }

    /**
     * GET /api/v1/hotels/:hotelId/reservations/ref/:bookingReference
     * Public (guest can look up their booking with reference number).
     */
    async getByRef(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = req.params['hotelId'] as string;
            const bookingReference = req.params['bookingReference'] as string;

            const reservation = await reservationService.getByBookingRef(hotelId, bookingReference);
            successResponse(res, {
                statusCode: StatusCodes.OK,
                message: 'Reservation fetched',
                data: reservation,
            });
        } catch (err) {
            next(err);
        }
    }

    /**
     * PATCH /api/v1/hotels/:hotelId/reservations/:id
     * Manager+ only. Updates notes and additional services.
     */
    async update(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = req.params['hotelId'] as string;
            const id = req.params['id'] as string;
            const body = req.body as UpdateReservationInput;
            const updatedBy = (req as any).user?.id || 'SYSTEM';

            const reservation = await reservationService.update(id, hotelId, body, updatedBy);
            successResponse(res, {
                statusCode: StatusCodes.OK,
                message: 'Reservation updated',
                data: reservation,
            });
        } catch (err) {
            next(err);
        }
    }

    /**
     * PATCH /api/v1/hotels/:hotelId/reservations/:id/cancel
     * Manager+ or Guest (own reservation). Cancels reservation & triggers refund flow.
     */
    async cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = req.params['hotelId'] as string;
            const id = req.params['id'] as string;
            const body = req.body as CancelReservationInput;
            const cancelledBy = (req as any).user?.id || 'GUEST';

            const reservation = await reservationService.cancel(id, hotelId, body, cancelledBy);
            successResponse(res, {
                statusCode: StatusCodes.OK,
                message: 'Reservation cancelled',
                data: reservation,
            });
        } catch (err) {
            next(err);
        }
    }

    /**
     * PATCH /api/v1/hotels/:hotelId/reservations/:id/check-in
     * Receptionist+. Marks guest as checked in, assigns physical rooms.
     */
    async checkIn(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = req.params['hotelId'] as string;
            const id = req.params['id'] as string;
            const body = req.body as CheckInInput;
            const staffId = (req as any).user?.id || 'SYSTEM';

            const reservation = await reservationService.checkIn(id, hotelId, body, staffId);
            successResponse(res, {
                statusCode: StatusCodes.OK,
                message: 'Guest checked in successfully',
                data: reservation,
            });
        } catch (err) {
            next(err);
        }
    }

    /**
     * PATCH /api/v1/hotels/:hotelId/reservations/:id/check-out
     * Receptionist+. Marks guest as checked out, applies any extra charges.
     */
    async checkOut(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = req.params['hotelId'] as string;
            const id = req.params['id'] as string;
            const body = req.body as CheckOutInput;
            const staffId = (req as any).user?.id || 'SYSTEM';

            const reservation = await reservationService.checkOut(id, hotelId, body, staffId);
            successResponse(res, {
                statusCode: StatusCodes.OK,
                message: 'Guest checked out successfully',
                data: reservation,
            });
        } catch (err) {
            next(err);
        }
    }
}

export const reservationController = new ReservationController();
