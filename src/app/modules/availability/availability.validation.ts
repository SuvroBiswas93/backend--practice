import { z } from 'zod';

// ─── Booking Status (mirrors Prisma enum) ─────────────────────────────────────

export const BookingStatusEnum = z.enum([
    'PENDING',
    'CONFIRMED',
    'CHECKED_IN',
    'CHECKED_OUT',
    'CANCELLED',
    'NO_SHOW',
    'REFUNDED',
]);
export type BookingStatus = z.infer<typeof BookingStatusEnum>;

// ─── Search Availability ──────────────────────────────────────────────────────

export const searchAvailabilitySchema = z
    .object({
        checkIn: z
            .string()
            .datetime({ offset: true, message: 'checkIn must be a valid ISO datetime string' })
            .transform((v) => new Date(v))
            .refine((d) => d >= new Date(new Date().setHours(0, 0, 0, 0)), {
                message: 'Check-in date cannot be in the past',
            }),
        checkOut: z
            .string()
            .datetime({ offset: true, message: 'checkOut must be a valid ISO datetime string' })
            .transform((v) => new Date(v)),
        adults: z.coerce.number().int().min(1, 'At least 1 adult required').max(20).default(1),
        children: z.coerce.number().int().min(0).max(20).default(0),
        rooms: z.coerce
            .number()
            .int()
            .min(1, 'At least 1 room required')
            .max(10, 'Maximum 10 rooms per search')
            .default(1),
        promoCode: z.string().trim().max(50).optional(),
    })
    .refine((data) => data.checkOut > data.checkIn, {
        message: 'Check-out must be after check-in',
        path: ['checkOut'],
    })
    .refine(
        (data) => {
            const nights =
                (data.checkOut.getTime() - data.checkIn.getTime()) / (1000 * 60 * 60 * 24);
            return nights <= 365;
        },
        { message: 'Stay cannot exceed 365 nights', path: ['checkOut'] },
    );

export type SearchAvailabilityDto = z.infer<typeof searchAvailabilitySchema>;

// ─── Calendar Query ───────────────────────────────────────────────────────────

export const calendarQuerySchema = z.object({
    year: z.coerce
        .number()
        .int()
        .min(2020, 'Year must be >= 2020')
        .max(2100, 'Year must be <= 2100'),
    month: z.coerce
        .number()
        .int()
        .min(1, 'Month must be 1-12')
        .max(12, 'Month must be 1-12'),
    roomId: z.string().uuid('roomId must be a valid UUID').optional(),
});

export type CalendarQueryDto = z.infer<typeof calendarQuerySchema>;

// ─── Room Type Availability (date-range picker for a single room) ─────────────

export const roomAvailabilityQuerySchema = z
    .object({
        checkIn: z.coerce.date(),
        checkOut: z.coerce.date(),
    })
    .refine((data) => data.checkOut > data.checkIn, {
        message: 'checkOut must be after checkIn',
        path: ['checkOut'],
    });

export type RoomAvailabilityQueryDto = z.infer<typeof roomAvailabilityQuerySchema>;

// ─── Room ID Param ─────────────────────────────────────────────────────────────

export const roomIdParamSchema = z.object({
    roomId: z.string().uuid('roomId must be a valid UUID'),
});

export type RoomIdParamDto = z.infer<typeof roomIdParamSchema>;

// ─── Block Dates (admin/manager — block specific dates for a room) ────────────

export const blockDatesSchema = z.object({
    roomId: z.string().uuid('roomId must be a valid UUID'),
    dates: z
        .array(
            z.coerce.date().refine((d) => d >= new Date(new Date().setHours(0, 0, 0, 0)), {
                message: 'Cannot block past dates',
            }),
        )
        .min(1, 'At least one date required')
        .max(365, 'Cannot block more than 365 dates at once'),
    reason: z.string().trim().max(255).optional(),
    blockedBy: z.string().trim().max(100).optional(), // userId or 'system'
});

export type BlockDatesDto = z.infer<typeof blockDatesSchema>;

// ─── Unblock Dates ─────────────────────────────────────────────────────────────

export const unblockDatesSchema = z.object({
    roomId: z.string().uuid('roomId must be a valid UUID'),
    dates: z.array(z.coerce.date()).min(1, 'At least one date required'),
});

export type UnblockDatesDto = z.infer<typeof unblockDatesSchema>;

// ─── Price Override for specific dates ───────────────────────────────────────

export const setDatePriceSchema = z.object({
    roomId: z.string().uuid(),
    date: z.coerce.date(),
    priceOverride: z
        .number()
        .positive('Price override must be positive')
        .nullable(),
});

export type SetDatePriceDto = z.infer<typeof setDatePriceSchema>;

// ─── Availability Check (internal — for booking flow validation) ──────────────

export const checkAvailabilitySchema = z
    .object({
        hotelId: z.string().uuid(),
        roomId: z.string().uuid(),
        checkIn: z.coerce.date(),
        checkOut: z.coerce.date(),
        requestedRooms: z.number().int().min(1).default(1),
    })
    .refine((d) => d.checkOut > d.checkIn, {
        message: 'checkOut must be after checkIn',
        path: ['checkOut'],
    });

export type CheckAvailabilityDto = z.infer<typeof checkAvailabilitySchema>;
