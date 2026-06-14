import { z } from 'zod';

// ─── Shared date helpers (same pattern as room-unit.validation / availability.validation) ────

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const dateStringSchema = z
    .string()
    .regex(isoDateRegex, 'Date must be in YYYY-MM-DD format')
    .refine((s) => !Number.isNaN(Date.parse(s)), 'Invalid calendar date');

const inclusiveDateRange = (q: { checkIn: string; checkOut: string }) =>
    Date.parse(q.checkOut) >= Date.parse(q.checkIn);

// ─── POST /rooms/reserve ────────────────────────────────────────────────────

const guestSchema = z.object({
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().min(1).max(100),
    email: z.string().trim().email(),
    phone: z.string().trim().min(1).max(30),
    nationality: z.string().trim().max(100).optional(),
    passportNumber: z.string().trim().max(50).optional(),
});

export const createReservationSchema = z
    .object({
        hotelId: z.string().uuid('Invalid hotel ID'),
        roomId: z.string().uuid('Invalid room ID'),
        checkIn: dateStringSchema,
        checkOut: dateStringSchema,
        guest: guestSchema,
        guestCount: z.number().int().min(1),
        specialRequests: z.string().trim().max(1000).optional(),
        pricePerNight: z.number().min(0),
        currency: z.string().trim().min(1).max(10),
    })
    .refine(inclusiveDateRange, { message: 'checkOut must be on or after checkIn', path: ['checkOut'] });

export type CreateReservationBody = z.infer<typeof createReservationSchema>;

// ─── Param schema: reservation ID ────────────────────────────────────────────

export const reservationIdParamsSchema = z.object({
    id: z.string().uuid('Invalid reservation ID'),
});
