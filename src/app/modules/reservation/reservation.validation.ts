// src/modules/reservations/dto/reservation.dto.js
// Zod schemas shared between frontend & backend

import { z } from 'zod';

// ─── Reusable sub-schemas ──────────────────────────────────────────────────

export const guestSchema = z.object({
    firstName: z.string().min(1).max(100).trim(),
    lastName: z.string().min(1).max(100).trim(),
    email: z.string().email().toLowerCase().trim(),
    phone: z.string().regex(/^\+?[0-9\s\-]{10,20}$/, 'Invalid phone number'),
    nationality: z.string().min(2).max(100).optional(),
    passportNumber: z.string().max(50).optional(),
    address: z.string().max(500).optional(),
});

export const roomSelectionSchema = z.object({
    roomTypeId: z.uuid(),
    ratePlanId: z.uuid(),
    adults: z.number().int().min(1).max(10),
    children: z.number().int().min(0).max(10),
    quantity: z.number().int().min(1).max(10).default(1),
});

export const additionalServiceSchema = z.object({
    serviceId: z.uuid(),
    quantity: z.number().int().min(1).max(20),
});

// ─── Create Reservation ────────────────────────────────────────────────────

export const createReservationSchema = z
    .object({
        guest: guestSchema,
        rooms: z.array(roomSelectionSchema).min(1).max(20),
        checkIn: z
            .string()
            .datetime({ offset: true })
            .transform((v) => new Date(v))
            .refine((d) => d > new Date(), { message: 'Check-in must be a future date' }),
        checkOut: z
            .string()
            .datetime({ offset: true })
            .transform((v) => new Date(v)),
        services: z.array(additionalServiceSchema).optional().default([]),
        source: z.enum(['WEBSITE', 'WALK_IN', 'OTA', 'PHONE', 'DASHBOARD']).default('WEBSITE'),
        promoCode: z.string().max(50).optional(),
        notes: z.string().max(1000).optional(),
        payAtHotel: z.boolean().default(false),
    })
    .refine((data) => data.checkOut > data.checkIn, {
        message: 'Check-out must be after check-in',
        path: ['checkOut'],
    });

// ─── Update Reservation ────────────────────────────────────────────────────

export const updateReservationSchema = z.object({
    notes: z.string().max(1000).optional(),
    services: z.array(additionalServiceSchema).optional(),
    promoCode: z.string().max(50).optional(),
});

// ─── Cancel Reservation ────────────────────────────────────────────────────

export const cancelReservationSchema = z.object({
    reason: z.string().min(3).max(500),
    refundRequested: z.boolean().default(true),
});

// ─── Check-in ─────────────────────────────────────────────────────────────

export const checkInSchema = z.object({
    roomIds: z.array(z.uuid()).min(1), // physical room assignments
    idVerified: z.boolean().refine((v) => v === true, {
        message: 'ID verification is required',
    }),
    notes: z.string().max(500).optional(),
});

// ─── Check-out ────────────────────────────────────────────────────────────

export const checkOutSchema = z.object({
    additionalCharges: z
        .array(
            z.object({
                description: z.string().min(1).max(200),
                amount: z.number().positive(),
            }),
        )
        .optional()
        .default([]),
    notes: z.string().max(500).optional(),
});

// ─── Params Schema ─────────────────────────────────────────────────────────

export const idParamSchema = z.object({ id: z.string().uuid() });
export const bookingRefParamSchema = z.object({ bookingReference: z.string().min(3).max(30) });

// ─── Query / Filter Schema ─────────────────────────────────────────────────

export const listReservationsQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW']).optional(),
    source: z.enum(['WEBSITE', 'WALK_IN', 'OTA', 'PHONE', 'DASHBOARD']).optional(),
    checkInFrom: z.coerce.date().optional(),
    checkInTo: z.coerce.date().optional(),
    search: z.string().max(100).optional(), // guest name / booking ref
    sortBy: z.enum(['createdAt', 'checkIn', 'checkOut', 'totalAmount']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// ─── Inferred TypeScript Types ────────────────────────────────────────────────
// Derive once here so every other module imports types — not Zod — from this file.

export type GuestInput = z.infer<typeof guestSchema>;
export type RoomSelectionItem = z.infer<typeof roomSelectionSchema>;
export type AdditionalServiceItem = z.infer<typeof additionalServiceSchema>;

export type CreateReservationInput = z.infer<typeof createReservationSchema>;
export type UpdateReservationInput = z.infer<typeof updateReservationSchema>;
export type CancelReservationInput = z.infer<typeof cancelReservationSchema>;
export type CheckInInput = z.infer<typeof checkInSchema>;
export type CheckOutInput = z.infer<typeof checkOutSchema>;
export type ListReservationsQuery = z.infer<typeof listReservationsQuerySchema>;

/** Single additional charge item inferred from checkOutSchema */
export type AdditionalCharge = CheckOutInput['additionalCharges'][number];
