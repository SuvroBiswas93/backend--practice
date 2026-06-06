import { z } from 'zod';
import { EventHallAvailabilityStatus } from './event-hall.interface';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const eventHallIdSchema = z.object({
    id: uuidSchema('Event hall id'),
});

export const eventHallSlugSchema = z.object({
    slug: z.string().trim().min(1, 'Event hall slug is required'),
});

const eventHallBodySchema = z.object({
    hotelId: uuidSchema('Hotel id'),
    name: z.string().trim().min(3, 'Name must be at least 3 characters').max(160),
    location: z.string().trim().max(255).optional(),
    capacity: z.coerce.number().int().positive('Capacity must be greater than zero').optional(),
});

export const createEventHallSchema = eventHallBodySchema;

export const updateEventHallSchema = eventHallBodySchema.partial();

export const eventHallListQuerySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    availabilityStatus: z.nativeEnum(EventHallAvailabilityStatus).optional(),
    supportedEventType: uuidSchema('Event type id').optional(),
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
