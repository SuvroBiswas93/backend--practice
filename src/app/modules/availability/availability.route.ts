import { Router, type IRouter, type NextFunction, type Response, type Request } from 'express';
import { availabilityController } from './availability.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    searchAvailabilitySchema,
    calendarQuerySchema,
    roomAvailabilityQuerySchema,
    roomIdParamSchema,
    blockDatesSchema,
    unblockDatesSchema,
    setDatePriceSchema,
    searchAvailabilityPSchema,
} from './availability.validation';

/**
 * Availability Routes
 *
 * Base: /api/v1/hotels/:hotelId/availability
 *
 * Public:
 *   GET    /search                    — search available rooms
 *   GET    /:roomId/daily             — per-day availability for date picker
 *   GET    /:roomId/check             — quick availability boolean check
 *
 * Staff (auth + role guard — add middleware when ready):
 *   GET    /calendar                  — hotel dashboard calendar view
 *   POST   /block                     — block dates for a room
 *   POST   /unblock                   — unblock dates
 *   PATCH  /price                     — set per-date price override
 */

const router: IRouter = Router({mergeParams: true});

// router.use("/:hotelId/availability", (req: Request , res: Response, next: NextFunction ) => next())

// ─── Public Routes ─────────────────────────────────────────────────────────────

/**
 * GET /search?checkIn=2026-06-01&checkOut=2026-06-05&adults=2&children=2&rooms=1
 * Example above matches the seeded 'Luxury Ocean View Suite' capacity.
 * TODO: add searchLimiter (rate limit) middleware
 */
router.get(
    '/search',
    validateRequest(searchAvailabilityPSchema, 'params'),
    validateRequest(searchAvailabilitySchema, 'query'),
    availabilityController.search,
);

/**
 * GET /:roomId/daily?checkIn=2026-06-01&checkOut=2026-06-05
 * For room detail page date picker (shows blocked/booked days).
 */
router.get(
    '/:roomId/daily',
    validateRequest(roomIdParamSchema, 'params'),
    validateRequest(roomAvailabilityQuerySchema, 'query'),
    availabilityController.getRoomDailyAvailability,
);

/**
 * GET /:roomId/check?checkIn=2026-06-01&checkOut=2026-06-05
 * Quick availability check — returns { isAvailable, blockedDates, bookedDates }.
 */
router.get(
    '/:roomId/check',
    validateRequest(roomIdParamSchema, 'params'),
    validateRequest(roomAvailabilityQuerySchema, 'query'),
    availabilityController.checkRoomAvailability,
);

// ─── Staff / Admin Routes ──────────────────────────────────────────────────────
// TODO: add authenticate + requireRoles('OWNER', 'ADMIN', 'MANAGER', 'RECEPTIONIST') middleware

/**
 * GET /calendar?year=2026&month=5&roomId=...
 * Hotel dashboard calendar — full month occupancy view.
 */
router.get(
    '/calendar',
    validateRequest(calendarQuerySchema, 'query'),
    availabilityController.getCalendar,
);

/**
 * POST /block
 * Body: { roomId, dates[], reason?, blockedBy? }
 * TODO: requireRoles('OWNER', 'ADMIN', 'MANAGER')
 */
router.post(
    '/block',
    validateRequest(blockDatesSchema),
    availabilityController.blockDates,
);

/**
 * POST /unblock
 * Body: { roomId, dates[] }
 * TODO: requireRoles('OWNER', 'ADMIN', 'MANAGER')
 */
router.post(
    '/unblock',
    validateRequest(unblockDatesSchema),
    availabilityController.unblockDates,
);

/**
 * PATCH /price
 * Body: { roomId, date, priceOverride }
 * TODO: requireRoles('OWNER', 'ADMIN', 'MANAGER')
 */
router.patch(
    '/price',
    validateRequest(setDatePriceSchema),
    availabilityController.setDatePrice,
);

export default router;
