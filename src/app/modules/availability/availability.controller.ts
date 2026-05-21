import type { Request, Response, NextFunction } from 'express';

import { StatusCodes } from 'http-status-codes';

import { successResponse } from '@utils/successResponse';
import { availabilityService } from './availability.service';

import {
    searchAvailabilitySchema,
    calendarQuerySchema,
    roomAvailabilityQuerySchema,
    roomIdParamSchema,
    blockDatesSchema,
    unblockDatesSchema,
    setDatePriceSchema,
} from './availability.validation';

// ─── AvailabilityController Class ─────────────────────────────────────────────

class AvailabilityController {
    /**
     * POST /api/v1/hotels/:hotelId/availability/search
     * Public — no auth required.
     * Body: { checkIn, checkOut, adults, children, rooms, promoCode? }
     */
    async search(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = (req.params['hotelId'] ?? (req as any).tenantId) as string;
            const input = req.body;

            const result = await availabilityService.searchAvailableRooms(hotelId, input);
            successResponse(res, { statusCode: StatusCodes.OK, message: 'Available rooms fetched successfully', data: result });
        } catch (err) {
            next(err);
        }
    }

    /**
     * GET /api/v1/hotels/:hotelId/availability/calendar?year=2026&month=5&roomId=...
     * Staff only — hotel dashboard calendar view.
     * TODO: add authenticate + requireRoles middleware
     */
    async getCalendar(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const hotelId = (req.params['hotelId'] ?? (req as any).tenantId) as string;
            const query = calendarQuerySchema.parse(req.query);

            const result = await availabilityService.getCalendar(hotelId, query);
            successResponse(res, { statusCode: StatusCodes.OK, message: 'Calendar data fetched successfully', data: result });
        } catch (err) {
            next(err);
        }
    }

    /**
     * GET /api/v1/hotels/:hotelId/availability/:roomId/daily?checkIn=...&checkOut=...
     * Public — room detail page date picker.
     */
    async getRoomDailyAvailability(
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> {
        try {
            const hotelId = (req.params['hotelId'] ?? (req as any).tenantId) as string;
            const { roomId } = roomIdParamSchema.parse(req.params);
            const query = roomAvailabilityQuerySchema.parse(req.query);

            const result = await availabilityService.getRoomDailyAvailability(
                hotelId,
                roomId,
                query,
            );
            successResponse(res, { statusCode: StatusCodes.OK, message: 'Room availability fetched successfully', data: result });
        } catch (err) {
            next(err);
        }
    }

    /**
     * GET /api/v1/hotels/:hotelId/availability/:roomId/check?checkIn=...&checkOut=...
     * Public — quick boolean availability check used before booking.
     */
    async checkRoomAvailability(
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> {
        try {
            const { roomId } = roomIdParamSchema.parse(req.params);
            const query = roomAvailabilityQuerySchema.parse(req.query);

            const result = await availabilityService.checkRoomAvailability(
                roomId,
                query.checkIn,
                query.checkOut,
            );
            successResponse(res, { statusCode: StatusCodes.OK, message: 'Availability check completed', data: result });
        } catch (err) {
            next(err);
        }
    }

    /**
     * POST /api/v1/hotels/:hotelId/availability/block
     * Staff only — block dates for maintenance, stop-sell, etc.
     * Body: { roomId, dates[], reason?, blockedBy? }
     * TODO: add authenticate + requireRoles('OWNER', 'ADMIN', 'MANAGER') middleware
     */
    async blockDates(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const body = blockDatesSchema.parse(req.body);
            const blockedBy =
                body.blockedBy ?? ((req as any).user?.id as string) ?? 'system';

            const count = await availabilityService.blockDates({
                roomId: body.roomId,
                dates: body.dates,
                blockedBy,
                reason: body.reason,
            });

            successResponse(res, { statusCode: StatusCodes.OK, message: `${count} date(s) blocked successfully`, data: { count } });
        } catch (err) {
            next(err);
        }
    }

    /**
     * POST /api/v1/hotels/:hotelId/availability/unblock
     * Staff only — unblock previously blocked dates.
     * Body: { roomId, dates[] }
     * TODO: add authenticate + requireRoles('OWNER', 'ADMIN', 'MANAGER') middleware
     */
    async unblockDates(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const body = unblockDatesSchema.parse(req.body);

            const count = await availabilityService.unblockDates({
                roomId: body.roomId,
                dates: body.dates,
            });

            successResponse(res, { statusCode: StatusCodes.OK, message: `${count} date(s) unblocked successfully`, data: { count } });
        } catch (err) {
            next(err);
        }
    }

    /**
     * PATCH /api/v1/hotels/:hotelId/availability/price
     * Staff only — set per-date price override for a room.
     * Body: { roomId, date, priceOverride }
     * TODO: add authenticate + requireRoles('OWNER', 'ADMIN', 'MANAGER') middleware
     */
    async setDatePrice(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const body = setDatePriceSchema.parse(req.body);

            await availabilityService.setDatePriceOverride({
                roomId: body.roomId,
                date: body.date,
                priceOverride: body.priceOverride,
            });

            successResponse(res, { statusCode: StatusCodes.OK, message: 'Price override updated successfully' });
        } catch (err) {
            next(err);
        }
    }
}

// ─── Export singleton instance ────────────────────────────────────────────────

export const availabilityController = new AvailabilityController();
