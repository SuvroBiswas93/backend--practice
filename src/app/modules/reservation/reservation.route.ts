// src/modules/reservations/reservation.routes.js

const { Router } = require('express');
const controller = require('./controllers/reservation.controller');
const { authenticate, authenticateOptional } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../guards/roles.guard');
const { enforceTenantAccess } = require('../../guards/tenant.guard');
const { auditLog } = require('../../middleware/audit.middleware');
const { validateBody, validateQuery, validateParams } = require('../../common/pipes/validate.pipe');
const { createReservationSchema, updateReservationSchema, cancelReservationSchema, checkInSchema, checkOutSchema, listReservationsQuerySchema } = require('./dto/reservation.dto');
const { z } = require('zod');
const rateLimit = require('express-rate-limit');

const router = Router();

const idParam = z.object({ id: z.string().uuid() });

// Rate limit on public booking creation
const createLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 10,
    message: { success: false, code: 'RATE_LIMITED', message: 'Too many booking attempts' },
});

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/reservations
 * Public (guest booking from hotel website) or authenticated staff (walk-in / phone).
 * authenticateOptional: attaches user if token present, but doesn't block guests.
 */
router.post('/', createLimiter, authenticateOptional, validateBody(createReservationSchema), auditLog('RESERVATION_CREATE', 'Reservation'), controller.create.bind(controller));

/**
 * GET /api/v1/reservations
 * Staff only. Dashboard reservation list.
 */
router.get(
    '/',
    authenticate,
    requireRoles('HOTEL_OWNER', 'HOTEL_MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'),
    enforceTenantAccess,
    validateQuery(listReservationsQuerySchema),
    controller.list.bind(controller),
);

/**
 * GET /api/v1/reservations/ref/:bookingReference
 * Public — guest can look up their own booking.
 * Must be declared BEFORE /:id route to avoid conflict.
 */
router.get('/ref/:bookingReference', validateParams(z.object({ bookingReference: z.string().min(3).max(30) })), controller.getByRef.bind(controller));

/**
 * GET /api/v1/reservations/:id
 * Staff only. Full detail view.
 */
router.get(
    '/:id',
    authenticate,
    requireRoles('HOTEL_OWNER', 'HOTEL_MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'),
    enforceTenantAccess,
    validateParams(idParam),
    controller.getById.bind(controller),
);

/**
 * PATCH /api/v1/reservations/:id
 * Manager+. Update notes / services.
 */
router.patch(
    '/:id',
    authenticate,
    requireRoles('HOTEL_OWNER', 'HOTEL_MANAGER'),
    enforceTenantAccess,
    validateParams(idParam),
    validateBody(updateReservationSchema),
    auditLog('RESERVATION_UPDATE', 'Reservation'),
    controller.update.bind(controller),
);

/**
 * PATCH /api/v1/reservations/:id/cancel
 * Manager+ or authenticated guest.
 * Guest cancellation handled in service layer with policy check.
 */
router.patch(
    '/:id/cancel',
    authenticate,
    validateParams(idParam),
    validateBody(cancelReservationSchema),
    auditLog('RESERVATION_CANCEL', 'Reservation'),
    controller.cancel.bind(controller),
);

/**
 * PATCH /api/v1/reservations/:id/check-in
 * Receptionist+ only. Physical check-in.
 */
router.patch(
    '/:id/check-in',
    authenticate,
    requireRoles('HOTEL_OWNER', 'HOTEL_MANAGER', 'RECEPTIONIST'),
    enforceTenantAccess,
    validateParams(idParam),
    validateBody(checkInSchema),
    auditLog('GUEST_CHECK_IN', 'Reservation'),
    controller.checkIn.bind(controller),
);

/**
 * PATCH /api/v1/reservations/:id/check-out
 * Receptionist+ only.
 */
router.patch(
    '/:id/check-out',
    authenticate,
    requireRoles('HOTEL_OWNER', 'HOTEL_MANAGER', 'RECEPTIONIST'),
    enforceTenantAccess,
    validateParams(idParam),
    validateBody(checkOutSchema),
    auditLog('GUEST_CHECK_OUT', 'Reservation'),
    controller.checkOut.bind(controller),
);

module.exports = router;
