import { Router, type IRouter, type Request, type Response, type NextFunction } from 'express';
import { reservationController } from './reservation.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createReservationSchema,
    updateReservationSchema,
    cancelReservationSchema,
    checkInSchema,
    checkOutSchema,
    listReservationsQuerySchema,
    idParamSchema,
    bookingRefParamSchema,
} from './reservation.validation';
import rateLimit from 'express-rate-limit';

const router: IRouter = Router({ mergeParams: true });


// Rate limit on public booking creation
const createLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 10,
    message: { success: false, code: 'RATE_LIMITED', message: 'Too many booking attempts' },
});

// ─── Public Routes ─────────────────────────────────────────────────────────────

/**
 * POST /
 * Public (guest booking from hotel website) or authenticated staff (walk-in / phone).
 * TODO: add authenticateOptional + auditLog middleware
 */
router.post(
    '/',
    createLimiter,
    validateRequest(createReservationSchema),
    reservationController.create,
);

/**
 * GET /ref/:bookingReference
 * Public — guest can look up their own booking.
 */
router.get(
    '/ref/:bookingReference',
    validateRequest(bookingRefParamSchema, 'params'),
    reservationController.getByRef,
);

// ─── Staff / Admin Routes ──────────────────────────────────────────────────────

/**
 * GET /
 * Staff only. Dashboard reservation list.
 * TODO: add authenticate + requireRoles + enforceTenantAccess middleware
 */
router.get(
    '/',
    validateRequest(listReservationsQuerySchema, 'query'),
    reservationController.list,
);

/**
 * GET /:id
 * Staff only. Full detail view.
 * TODO: add authenticate + requireRoles + enforceTenantAccess middleware
 */
router.get(
    '/:id',
    validateRequest(idParamSchema, 'params'),
    reservationController.getById,
);

/**
 * PATCH /:id
 * Manager+. Update notes / services.
 * TODO: add authenticate + requireRoles + enforceTenantAccess + auditLog middleware
 */
router.patch(
    '/:id',
    validateRequest(idParamSchema, 'params'),
    validateRequest(updateReservationSchema),
    reservationController.update,
);

/**
 * PATCH /:id/cancel
 * Manager+ or authenticated guest.
 * TODO: add authenticate + auditLog middleware
 */
router.patch(
    '/:id/cancel',
    validateRequest(idParamSchema, 'params'),
    validateRequest(cancelReservationSchema),
    reservationController.cancel,
);

/**
 * PATCH /:id/check-in
 * Receptionist+ only. Physical check-in.
 * TODO: add authenticate + requireRoles + enforceTenantAccess + auditLog middleware
 */
router.patch(
    '/:id/check-in',
    validateRequest(idParamSchema, 'params'),
    validateRequest(checkInSchema),
    reservationController.checkIn,
);

/**
 * PATCH /:id/check-out
 * Receptionist+ only.
 * TODO: add authenticate + requireRoles + enforceTenantAccess + auditLog middleware
 */
router.patch(
    '/:id/check-out',
    validateRequest(idParamSchema, 'params'),
    validateRequest(checkOutSchema),
    reservationController.checkOut,
);

export default router;
