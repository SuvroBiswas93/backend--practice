import { z } from 'zod';
import { EventType } from '@/app/modules/event/root/event.interface';
import { EventHallAvailabilityStatus, EventHallPriceType } from './event-hall.interface';

const dateSchema = z.coerce.date();

export const eventHallIdSchema = z.object({
    id: z.string().trim().uuid('Event hall id must be a valid UUID'),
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
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID'),
    name: z.string().trim().min(3, 'Name must be at least 3 characters').max(160),
    capacity: z.coerce.number().int().positive('Capacity must be greater than zero'),
    supportedEventTypes: z.array(z.enum(EventType)).min(1, 'At least one supported event type is required'),
    facilities: z.array(z.string().trim().min(1).max(80)).default([]),
    images: z.array(z.url()).default([]),
    priceName: z.string().trim().min(1).max(80),
    priceType: z.enum(EventHallPriceType),
    pricing: pricingSchema,
    availabilityDate: dateSchema,
    availabilityStatus: z.enum(EventHallAvailabilityStatus).optional(),
});

export const createEventHallSchema = eventHallBodySchema;

export const updateEventHallSchema = eventHallBodySchema.partial();

export const eventHallListQuerySchema = z.object({
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID').optional(),
    availabilityStatus: z.enum(EventHallAvailabilityStatus).optional(),
    eventType: z.enum(EventType).optional(),
});

export const eventHallSlugQuerySchema = z.object({
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID').optional(),
});

export const eventHallAvailabilityQuerySchema = z
    .object({
        startDate: dateSchema,
        endDate: dateSchema,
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
