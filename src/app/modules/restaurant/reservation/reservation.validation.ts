import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const createReservationSchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    tableId: z.uuid().nullable().optional(),
    customerName: z.string().min(2),
    phone: z.string().min(5),
    reservationTime: z.string().datetime(),
    guestCount: z.number().int().positive(),
});

export const updateReservationSchema = z.object({
    tableId: z.uuid().nullable().optional(),
    customerName: z.string().min(2).optional(),
    phone: z.string().min(5).optional(),
    reservationTime: z.string().datetime().optional(),
    guestCount: z.number().int().positive().optional(),
    status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'SEATED', 'NO_SHOW']).optional(),
});

export const reservationIdParamsSchema = z.object({
    id: z.uuid(),
});

export type CreateReservationBody = z.infer<typeof createReservationSchema>;
export type UpdateReservationBody = z.infer<typeof updateReservationSchema>;
