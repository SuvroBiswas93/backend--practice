import { z } from 'zod';

export const createReservationSchema = z.object({
    outletId: z.string().uuid(),
    tableId: z.string().uuid().nullable().optional(),
    customerName: z.string().min(2),
    phone: z.string().min(5),
    reservationTime: z.string().datetime(),
    guestCount: z.number().int().positive(),
    notes: z.string().nullable().optional(),
});

export const updateReservationSchema = z.object({
    tableId: z.string().uuid().nullable().optional(),
    customerName: z.string().min(2).optional(),
    phone: z.string().min(5).optional(),
    reservationTime: z.string().datetime().optional(),
    guestCount: z.number().int().positive().optional(),
    status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'SEATED', 'NO_SHOW']).optional(),
    notes: z.string().nullable().optional(),
});

export const reservationIdParamsSchema = z.object({
    id: z.string().uuid(),
});

export const outletIdParamsSchema = z.object({
    outletId: z.string().uuid(),
});

export type CreateReservationBody = z.infer<typeof createReservationSchema>;
export type UpdateReservationBody = z.infer<typeof updateReservationSchema>;
