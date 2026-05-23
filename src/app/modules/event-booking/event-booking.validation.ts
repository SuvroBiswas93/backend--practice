import { z } from 'zod';
import { BookingStatusEnum, PaymentStatusEnum } from './event-booking.interface';

export const eventBookingIdSchema = z.object({
    id: z.string().trim().uuid('Booking id must be a valid UUID'),
});

const eventBookingBodySchema = z.object({
    userId: z.string().trim().uuid('User id must be a valid UUID'),
    eventId: z.string().trim().uuid('Event id must be a valid UUID'),
    seats: z.coerce.number().int().positive('Seats must be greater than zero'),
    paymentStatus: z.enum([
        PaymentStatusEnum.PENDING,
        PaymentStatusEnum.PAID,
        PaymentStatusEnum.FAILED,
        PaymentStatusEnum.REFUNDED,
        PaymentStatusEnum.PARTIALLY_PAID,
    ]).optional(),
    bookingStatus: z.enum([
        BookingStatusEnum.PENDING,
        BookingStatusEnum.CONFIRMED,
        BookingStatusEnum.CANCELLED,
    ]).optional(),
    paymentRef: z.string().trim().nullable().optional(),
});

export const createEventBookingSchema = eventBookingBodySchema.pick({
    userId: true,
    eventId: true,
    seats: true,
});

export const updateEventBookingSchema = z.object({
    paymentStatus: z.enum([
        PaymentStatusEnum.PENDING,
        PaymentStatusEnum.PAID,
        PaymentStatusEnum.FAILED,
        PaymentStatusEnum.REFUNDED,
        PaymentStatusEnum.PARTIALLY_PAID,
    ]).optional(),
    bookingStatus: z.enum([
        BookingStatusEnum.PENDING,
        BookingStatusEnum.CONFIRMED,
        BookingStatusEnum.CANCELLED,
    ]).optional(),
    paymentRef: z.string().trim().nullable().optional(),
});

export const eventBookingListQuerySchema = z.object({
    eventId: z.string().trim().uuid('Event id must be a valid UUID').optional(),
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID').optional(),
    paymentStatus: z.enum([
        PaymentStatusEnum.PENDING,
        PaymentStatusEnum.PAID,
        PaymentStatusEnum.FAILED,
        PaymentStatusEnum.REFUNDED,
        PaymentStatusEnum.PARTIALLY_PAID,
    ]).optional(),
    bookingStatus: z.enum([
        BookingStatusEnum.PENDING,
        BookingStatusEnum.CONFIRMED,
        BookingStatusEnum.CANCELLED,
    ]).optional(),
    page: z
        .string()
        .transform((val) => parseInt(val, 10))
        .refine((val) => val >= 1, 'Page must be greater than 0')
        .optional()
        .default('1'),
    limit: z
        .string()
        .transform((val) => parseInt(val, 10))
        .refine((val) => val > 0 && val <= 100, 'Limit must be between 1 and 100')
        .optional()
        .default('10'),
});

export const cancelEventBookingSchema = z.object({
    reason: z.string().trim().max(500).optional(),
});

export type CreateEventBookingBody = z.infer<typeof createEventBookingSchema>;
export type UpdateEventBookingBody = z.infer<typeof updateEventBookingSchema>;
export type EventBookingListQueryParams = z.infer<typeof eventBookingListQuerySchema>;
export type CancelEventBookingBody = z.infer<typeof cancelEventBookingSchema>;
