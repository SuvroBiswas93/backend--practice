import { z } from 'zod';
import { EventTypeV } from '@/generated/prisma/enums';
import { EventHallAvailabilityStatus, EventHallPriceType } from './event-hall.interface';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const eventHallIdSchema = z.object({
    id: uuidSchema('Event hall id'),
});

export const eventHallSlugSchema = z.object({
    slug: z.string().trim().min(1, 'Event hall slug is required'),
});

const pricingSchema = z
    .object({
        basePrice: z.coerce.number().nonnegative('Base price cannot be negative').optional(),
        hourlyPrice: z.coerce.number().nonnegative('Hourly price cannot be negative').optional(),
        perDayPrice: z.coerce.number().nonnegative('Per day price cannot be negative').optional(),
        amount: z.coerce.number().nonnegative('Amount cannot be negative').optional(),
        currency: z.string().trim().length(3, 'Currency must be an ISO 4217 code').optional(),
    })
    .strict();

const eventHallBodySchema = z.object({
    hotelId: uuidSchema('Hotel id'),
    name: z.string().trim().min(3, 'Name must be at least 3 characters').max(160),
    location: z.string().trim().max(255).optional(),
    capacity: z.coerce.number().int().positive('Capacity must be greater than zero').optional(),
    supportedEventTypes: z.array(z.nativeEnum(EventTypeV)).min(1, 'At least one supported event type is required'),
    facilities: z.array(z.string().trim().min(1).max(80)).default([]),
    images: z.array(z.string().url()).default([]),
    priceName: z.string().trim().min(1).max(80),
    priceType: z.nativeEnum(EventHallPriceType),
    pricing: pricingSchema,
    availabilityDate: z.coerce.date(),
    availabilityStatus: z.nativeEnum(EventHallAvailabilityStatus).optional(),
});

export const createEventHallSchema = eventHallBodySchema;

export const updateEventHallSchema = eventHallBodySchema.partial();

export const eventHallListQuerySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    availabilityStatus: z.nativeEnum(EventHallAvailabilityStatus).optional(),
    supportedEventType: z.nativeEnum(EventTypeV).optional(),
});

export const eventHallSlugQuerySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
});

export const eventHallAvailabilityQuerySchema = z
    .object({
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
    })
    .refine((data) => data.endDate > data.startDate, {
        path: ['endDate'],
        message: 'End date must be after start date',
    });

export type CreateEventHallBody = z.infer<typeof createEventHallSchema>;
export type UpdateEventHallBody = z.infer<typeof updateEventHallSchema>;
export type EventHallListQueryParams = z.infer<typeof eventHallListQuerySchema>;
export type EventHallSlugQueryParams = z.infer<typeof eventHallSlugQuerySchema>;
export type EventHallAvailabilityQueryParams = z.infer<typeof eventHallAvailabilityQuerySchema>;
