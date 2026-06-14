// mahi — shared Zod schemas for the room availability module
// mahi — Two query shapes: admin (status board) and public (guest-facing list).
// mahi — Both require a hotelId + inclusive [from, to] date range.

import { z } from 'zod';

// mahi — strict YYYY-MM-DD string with a real calendar-date check
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const dateStringSchema = z
    .string()
    .regex(isoDateRegex, 'Date must be in YYYY-MM-DD format')
    .refine((s) => !Number.isNaN(Date.parse(s)), 'Invalid calendar date');

// mahi — refinement: `to` must be on or after `from` (inclusive range)
const inclusiveDateRange = (q: { from: string; to: string }) => Date.parse(q.to) >= Date.parse(q.from);

// ─── Admin: GET /rooms/status (merged from room-unit/room-status.validation) ────

// mahi — query schema for the admin per-day room status board
export const roomStatusQuerySchema = z
    .object({
        hotelId: z.string().uuid('Invalid hotel ID format'),
        from: dateStringSchema,
        to: dateStringSchema,
    })
    .refine(inclusiveDateRange, { message: '`to` must be on or after `from`', path: ['to'] });

export type RoomStatusQuery = z.infer<typeof roomStatusQuerySchema>;

// ─── Public: GET /rooms/available (merged from availability/public-availability.validation) ────

// mahi — query schema for the unauthenticated public room availability list
export const publicRoomAvailableQuerySchema = z
    .object({
        hotelId: z.string().uuid('Invalid hotel ID format'),
        from: dateStringSchema,
        to: dateStringSchema,
    })
    .refine(inclusiveDateRange, { message: '`to` must be on or after `from`', path: ['to'] });

export type PublicRoomAvailableQuery = z.infer<typeof publicRoomAvailableQuerySchema>;
