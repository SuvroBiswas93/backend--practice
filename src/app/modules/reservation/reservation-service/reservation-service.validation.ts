import { z } from 'zod';

// ─── Param Schemas ────────────────────────────────────────────────────────────

export const reservationServiceIdSchema = z.object({
    id: z.string().trim().uuid('Reservation service id must be a valid UUID'),
});

// ─── Query Schema ─────────────────────────────────────────────────────────────

export const reservationServiceListQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
    search: z.string().trim().max(100).optional(),
    reservationId: z.string().trim().uuid('Reservation id must be a valid UUID').optional(),
    serviceId: z.string().trim().uuid('Service id must be a valid UUID').optional(),
});

// ─── Create Body Schema ───────────────────────────────────────────────────────

export const createReservationServiceSchema = z.object({
    reservationId: z.string().trim().uuid('Reservation id must be a valid UUID'),
    serviceId: z.string().trim().uuid('Service id must be a valid UUID').optional(),
    serviceName: z.string().trim().min(1, 'Service name is required').max(255, 'Service name too long'),
    quantity: z.coerce.number().int().positive('Quantity must be a positive integer'),
    unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative'),
    totalPrice: z.coerce.number().min(0, 'Total price cannot be negative'),
});

// ─── Update Body Schema ───────────────────────────────────────────────────────

export const updateReservationServiceSchema = z.object({
    serviceId: z.string().trim().uuid('Service id must be a valid UUID').optional(),
    serviceName: z.string().trim().min(1, 'Service name is required').max(255, 'Service name too long').optional(),
    quantity: z.coerce.number().int().positive('Quantity must be a positive integer').optional(),
    unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative').optional(),
    totalPrice: z.coerce.number().min(0, 'Total price cannot be negative').optional(),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────

export type CreateReservationServiceBody = z.infer<typeof createReservationServiceSchema>;
export type UpdateReservationServiceBody = z.infer<typeof updateReservationServiceSchema>;
export type ReservationServiceListQueryParams = z.infer<typeof reservationServiceListQuerySchema>;
