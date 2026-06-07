import { z } from 'zod';

// ─── Param Schemas ────────────────────────────────────────────────────────────

export const reservationIdSchema = z.object({
    id: z.string().trim().uuid('Reservation id must be a valid UUID'),
});

// ─── Query Schema ─────────────────────────────────────────────────────────────

export const reservationListQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
    search: z.string().trim().max(100).optional(),
    status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW', 'REFUNDED']).optional(),
    guestId: z.string().trim().uuid('Guest id must be a valid UUID').optional(),
});

// ─── Update Body Schema ───────────────────────────────────────────────────────

const reservationBodySchema = z.object({
    roomId: z.string().trim().uuid('Room id must be a valid UUID').optional(),
    guestId: z.string().trim().uuid('Guest id must be a valid UUID').optional(),
    childrenId: z.string().trim().uuid('Children id must be a valid UUID').optional(),
    guestCount: z.coerce.number().int().positive('Guest count must be a positive integer').optional(),
    discountAmount: z.coerce.number().min(0, 'Discount cannot be negative').optional(),
    specialRequests: z.string().trim().max(1000, 'Special requests too long').optional(),
    subtotal: z.coerce.number().min(0, 'Subtotal cannot be negative').optional(),
    couponCodeId: z.string().trim().uuid('Coupon code id must be a valid UUID').optional(),
    totalPrice: z.coerce.number().min(0, 'Total price cannot be negative').optional(),
    status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW', 'REFUNDED']).optional(),
    paymentId: z.string().trim().uuid('Payment id must be a valid UUID').optional(),
    paymentType: z.string().trim().optional(),
    cancelledAt: z.string().datetime({ message: 'cancelledAt must be a valid ISO datetime' }).optional(),
    currencyId: z.string().trim().uuid('Currency id must be a valid UUID').optional(),
    cancelledByUserId: z.string().trim().uuid('cancelledByUserId must be a valid UUID').optional(),
    cancellationReason: z.string().trim().max(500, 'Cancellation reason too long').optional(),

    // Nested updates
    guest: z
        .object({
            firstName: z.string().trim().optional(),
            lastName: z.string().trim().optional(),
            email: z.string().email().optional(),
            phone: z.string().trim().optional(),
            nationality: z.string().trim().optional(),
        })
        .optional(),

    reservationRooms: z
        .array(
            z.object({
                id: z.string().uuid(),
                pricePerNight: z.coerce.number().min(0).optional(),
                adults: z.coerce.number().int().min(0).optional(),
                children: z.coerce.number().int().min(0).optional(),
            }),
        )
        .optional(),

    children: z
        .array(
            z.object({
                id: z.string().uuid(),
                childrenCount: z.coerce.number().int().min(0).optional(),
                childrenAge: z.coerce.number().int().min(0).optional(),
            }),
        )
        .optional(),

    currency: z
        .object({
            id: z.string().uuid(),
            currencyType: z.string().trim().optional(),
            currency: z.string().trim().optional(),
        })
        .optional(),

    payment: z
        .object({
            id: z.string().uuid(),
            amount: z.coerce.number().min(0).optional(),
            currency: z.string().trim().optional(),
            status: z.string().trim().optional(),
        })
        .optional(),

    services: z
        .array(
            z.object({
                id: z.string().uuid(),
                serviceName: z.string().trim().optional(),
                quantity: z.coerce.number().int().min(0).optional(),
                unitPrice: z.coerce.number().min(0).optional(),
                totalPrice: z.coerce.number().min(0).optional(),
            }),
        )
        .optional(),
});

export const updateReservationSchema = reservationBodySchema;

// ─── Status Update Schema ─────────────────────────────────────────────────────

export const updateReservationStatusSchema = z.object({
    status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW', 'REFUNDED'] as const, { message: 'Invalid reservation status' }),
    cancelledAt: z.string().datetime({ message: 'cancelledAt must be a valid ISO datetime' }).optional(),
    cancelledByUserId: z.string().trim().uuid('cancelledByUserId must be a valid UUID').optional(),
    cancellationReason: z.string().trim().max(500, 'Cancellation reason too long').optional(),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────

export type UpdateReservationBody = z.infer<typeof updateReservationSchema>;
export type UpdateReservationStatusBody = z.infer<typeof updateReservationStatusSchema>;
export type ReservationListQueryParams = z.infer<typeof reservationListQuerySchema>;
