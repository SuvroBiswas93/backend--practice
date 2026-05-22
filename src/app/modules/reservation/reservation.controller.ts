// src/modules/reservations/controllers/reservation.controller.js

const reservationService = require('../services/reservation.service');
const { sendSuccess, paginate } = require('../../../common/interceptors/response.interceptor');

class ReservationController {
    /**
     * POST /api/v1/reservations
     * Public (guest booking) or Staff (walk-in / phone booking).
     * Tenant resolved from subdomain; createdBy from JWT if authenticated.
     */
    async create(req: any, res: any, next: any) {
        try {
            const createdBy = req.user?.id || 'GUEST';
            const reservation = await reservationService.create(req.tenantId, req.body, createdBy);
            return sendSuccess(res, reservation, 'Reservation created successfully', 201);
        } catch (err) {
            next(err);
        }
    }

    /**
     * GET /api/v1/reservations
     * Staff only. Paginated & filtered reservation list.
     */
    async list(req: any, res: any, next: any) {
        try {
            const { total, items } = await reservationService.list(req.tenantId, req.query);
            const meta = paginate(total, req.query.page, req.query.limit);
            return sendSuccess(res, items, 'Reservations fetched', 200, meta);
        } catch (err) {
            next(err);
        }
    }

    /**
     * GET /api/v1/reservations/:id
     * Staff only. Full reservation detail.
     */
    async getById(req: any, res: any, next: any) {
        try {
            const reservation = await reservationService.getById(req.params.id, req.tenantId);
            return sendSuccess(res, reservation, 'Reservation fetched');
        } catch (err) {
            next(err);
        }
    }

    /**
     * GET /api/v1/reservations/ref/:bookingReference
     * Public (guest can look up their booking with reference number).
     */
    async getByRef(req: any, res: any, next: any) {
        try {
            const reservation = await reservationService.getByBookingRef(req.tenantId, req.params.bookingReference);
            return sendSuccess(res, reservation, 'Reservation fetched');
        } catch (err) {
            next(err);
        }
    }

    /**
     * PATCH /api/v1/reservations/:id
     * Manager+ only. Updates notes and additional services.
     */
    async update(req: any, res: any, next: any) {
        try {
            const reservation = await reservationService.update(req.params.id, req.tenantId, req.body, req.user.id);
            return sendSuccess(res, reservation, 'Reservation updated');
        } catch (err) {
            next(err);
        }
    }

    /**
     * PATCH /api/v1/reservations/:id/cancel
     * Manager+ or Guest (own reservation). Cancels reservation & triggers refund flow.
     */
    async cancel(req: any, res: any, next: any) {
        try {
            const reservation = await reservationService.cancel(req.params.id, req.tenantId, req.body, req.user?.id || 'GUEST');
            return sendSuccess(res, reservation, 'Reservation cancelled');
        } catch (err) {
            next(err);
        }
    }

    /**
     * PATCH /api/v1/reservations/:id/check-in
     * Receptionist+. Marks guest as checked in, assigns physical rooms.
     */
    async checkIn(req: any, res: any, next: any) {
        try {
            const reservation = await reservationService.checkIn(req.params.id, req.tenantId, req.body, req.user.id);
            return sendSuccess(res, reservation, 'Guest checked in successfully');
        } catch (err) {
            next(err);
        }
    }

    /**
     * PATCH /api/v1/reservations/:id/check-out
     * Receptionist+. Marks guest as checked out, applies any extra charges.
     */
    async checkOut(req: any, res: any, next: any) {
        try {
            const reservation = await reservationService.checkOut(req.params.id, req.tenantId, req.body, req.user.id);
            return sendSuccess(res, reservation, 'Guest checked out successfully');
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new ReservationController();
