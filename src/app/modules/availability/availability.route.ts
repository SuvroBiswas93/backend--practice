import { Router, type IRouter } from 'express';
import { availabilityController } from './availability.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import { searchAvailabilitySchema } from './availability.validation';

/**
 * Availability Routes
 *
 * All middleware (auth, roles, rate-limiting, validation pipes) are left
 * as TODO stubs — implement them when ready.
 *
 * Base: /api/v1/hotels/:hotelId/availability
 *
 * Public:
 *   POST   /search                    — search available rooms
 *   GET    /:roomId/daily             — per-day availability for date picker
 *   GET    /:roomId/check             — quick availability boolean check
 *
 * Staff (auth + role guard — add middleware when ready):
 *   GET    /calendar                  — hotel dashboard calendar view
 *   POST   /block                     — block dates for a room
 *   POST   /unblock                   — unblock dates
 *   PATCH  /price                     — set per-date price override
 */

const router: IRouter = Router({ mergeParams: true }); // mergeParams = inherit hotelId from parent router

// ─── Public Routes ─────────────────────────────────────────────────────────────

/**
 * POST /search
 * Body: { checkIn, checkOut, adults, children, rooms, promoCode? }
 * TODO: add searchLimiter (rate limit) middleware
 */
router.post('/search', validateRequest(searchAvailabilitySchema), availabilityController.search);

/**
 * GET /:roomId/daily?checkIn=...&checkOut=...
 * For room detail page date picker (shows blocked/booked days).
 */
router.get('/:roomId/daily', availabilityController.getRoomDailyAvailability);

/**
 * GET /:roomId/check?checkIn=...&checkOut=...
 * Quick availability check — returns { isAvailable, blockedDates, bookedDates }.
 */
router.get('/:roomId/check', availabilityController.checkRoomAvailability);

// ─── Staff / Admin Routes ──────────────────────────────────────────────────────
// TODO: add authenticate + requireRoles('OWNER', 'ADMIN', 'MANAGER', 'RECEPTIONIST') middleware

/**
 * GET /calendar?year=2026&month=5&roomId=...
 * Hotel dashboard calendar — full month occupancy view.
 */
router.get('/calendar', availabilityController.getCalendar);

/**
 * POST /block
 * Body: { roomId, dates[], reason?, blockedBy? }
 * Block specific dates (maintenance, stop-sell, etc.).
 * TODO: requireRoles('OWNER', 'ADMIN', 'MANAGER')
 */
router.post('/block', availabilityController.blockDates);

/**
 * POST /unblock
 * Body: { roomId, dates[] }
 * TODO: requireRoles('OWNER', 'ADMIN', 'MANAGER')
 */
router.post('/unblock', availabilityController.unblockDates);

/**
 * PATCH /price
 * Body: { roomId, date, priceOverride }
 * Set or clear a per-date price override.
 * TODO: requireRoles('OWNER', 'ADMIN', 'MANAGER')
 */
router.patch('/price', availabilityController.setDatePrice);

export default router;
