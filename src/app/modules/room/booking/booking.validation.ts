import { z } from 'zod';
import { BookingStatus, PaymentStatus } from '@/generated/prisma/enums';

export const roomBookingIdSchema = z.object({
    id: z.string().trim().uuid('Booking id must be a valid UUID'),
});

const roomBookingBodySchema = z.object({
    guestId: z.string().trim().uuid('Guest id must be a valid UUID'),
    roomId: z.string().trim().uuid('Room id must be a valid UUID'),
    guestCount: z.coerce.number().int().positive('Guest count must be greater than zero'),
    specialRequests: z.string().trim().max(1000).optional(),
    subtotal: z.coerce.number().min(0),
    totalPrice: z.coerce.number().min(0),
    paymentType: z.string().trim().min(1),
});

export const createRoomBookingSchema = roomBookingBodySchema;

export const updateRoomBookingSchema = z.object({
    paymentStatus: z.nativeEnum(PaymentStatus).optional(),
    bookingStatus: z.nativeEnum(BookingStatus).optional(),
    paymentRef: z.string().trim().nullable().optional(),
});

export const roomBookingListQuerySchema = z.object({
    roomId: z.string().trim().uuid('Room id must be a valid UUID').optional(),
    paymentStatus: z.nativeEnum(PaymentStatus).optional(),
    bookingStatus: z.nativeEnum(BookingStatus).optional(),
    page: z
        .string()
        .transform((val) => parseInt(val, 10))
        .refine((val) => val >= 1, 'Page must be greater than 0')
        .optional()
        .default(1),
    limit: z
        .string()
        .transform((val) => parseInt(val, 10))
        .refine((val) => val > 0 && val <= 100, 'Limit must be between 1 and 100')
        .optional()
        .default(10),
});

export const cancelRoomBookingSchema = z.object({
    reason: z.string().trim().max(500).optional(),
});

export type CreateRoomBookingBody = z.infer<typeof roomBookingBodySchema>;
export type UpdateRoomBookingBody = z.infer<typeof updateRoomBookingSchema>;
export type RoomBookingListQueryParams = z.infer<typeof roomBookingListQuerySchema>;
export type CancelRoomBookingBody = z.infer<typeof cancelRoomBookingSchema>;
