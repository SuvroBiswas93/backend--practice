import { z } from 'zod';

const dateSchema = z.coerce.date();
const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);
const urlSchema = z.string().trim().url('Invalid URL');
const optionalUrlSchema = z.preprocess((value) => (typeof value === 'string' && value.trim() === '' ? undefined : value), urlSchema.nullable().optional());

export const eventIdSchema = z.object({
    id: z.string().trim().uuid('Event id must be a valid UUID'),
});

export const eventSlugSchema = z.object({
    slug: z.string().trim().min(1, 'Event slug is required'),
});

const eventBodySchema = z.object({
    hotelId: uuidSchema('Hotel id'),
    hallId: uuidSchema('Hall id').nullable().optional(),
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
    typeId: uuidSchema('Event type id'),
    statusId: uuidSchema('Event status id'),
    description: z.string().trim().max(5000).nullable().optional(),
    startDate: dateSchema,
    endDate: dateSchema,
    capacity: z.coerce.number().int().positive('Capacity must be greater than zero'),
    ticketPrice: z.coerce.number().nonnegative('Ticket price cannot be negative').optional(),
    thumbnail: optionalUrlSchema,
    gallery: z.array(urlSchema).default([]),
    organizerId: uuidSchema('Organizer id').nullable().optional(),
});

export const createEventSchema = eventBodySchema.refine((data) => data.endDate > data.startDate, {
    path: ['endDate'],
    message: 'End date must be after start date',
});

export const updateEventSchema = eventBodySchema
    .omit({ hotelId: true })
    .partial()
    .refine(
        (data) => {
            if (!data.startDate || !data.endDate) return true;
            return data.endDate > data.startDate;
        },
        {
            path: ['endDate'],
            message: 'End date must be after start date',
        },
    );

export const eventListQuerySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    hallId: uuidSchema('Hall id').optional(),
    typeId: uuidSchema('Event type id').optional(),
    statusId: uuidSchema('Event status id').optional(),
    organizerId: uuidSchema('Organizer id').optional(),
    live: z
        .enum(['true', 'false'])
        .transform((value) => value === 'true')
        .optional(),
});

export type CreateEventBody = z.infer<typeof createEventSchema>;
export type UpdateEventBody = z.infer<typeof updateEventSchema>;
export type EventListQueryParams = z.infer<typeof eventListQuerySchema>;
