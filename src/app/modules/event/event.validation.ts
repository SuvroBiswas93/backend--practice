import { z } from 'zod';
import { EventStatus, EventType } from './event.interface';

const dateSchema = z.coerce.date();

export const eventIdSchema = z.object({
    id: z.string().trim().uuid('Event id must be a valid UUID'),
});

export const eventSlugSchema = z.object({
    slug: z.string().trim().min(1, 'Event slug is required'),
});

const organizerInfoSchema = z
    .object({
        name: z.string().trim().min(1).max(120).optional(),
        phone: z.string().trim().min(3).max(30).optional(),
        email: z.email().optional(),
    })
    .strict()
    .optional();

const eventBodySchema = z.object({
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID'),
    hallId: z.string().trim().uuid('Hall id must be a valid UUID').nullable().optional(),
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
    type: z.enum(EventType),
    description: z.string().trim().max(5000).nullable().optional(),
    eventStatus: z.enum([EventStatus.DRAFT, EventStatus.PENDING_APPROVAL]).optional(),
    startDate: dateSchema,
    endDate: dateSchema,
    capacity: z.coerce.number().int().positive('Capacity must be greater than zero'),
    ticketPrice: z.coerce.number().nonnegative('Ticket price cannot be negative'),
    thumbnail: z.url().nullable().optional(),
    gallery: z.array(z.url()).default([]),
    organizerInfo: organizerInfoSchema,
    createdBy: z.string().trim().uuid('Creator id must be a valid UUID').nullable().optional(),
});

export const createEventSchema = eventBodySchema.refine((data) => data.endDate > data.startDate, {
    path: ['endDate'],
    message: 'End date must be after start date',
});

export const updateEventSchema = eventBodySchema.partial().refine(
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
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID').optional(),
    status: z.enum(EventStatus).optional(),
    type: z.enum(EventType).optional(),
    live: z
        .enum(['true', 'false'])
        .transform((value) => value === 'true')
        .optional(),
});

export type CreateEventBody = z.infer<typeof createEventSchema>;
export type UpdateEventBody = z.infer<typeof updateEventSchema>;
export type EventListQueryParams = z.infer<typeof eventListQuerySchema>;
