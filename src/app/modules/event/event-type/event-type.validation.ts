import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const eventTypeIdSchema = z.object({
    id: uuidSchema('Event type id'),
});

const eventTypeBodySchema = z.object({
    name: z.string().trim().min(1, 'Name is required').max(100),
});

export const createEventTypeSchema = eventTypeBodySchema;

export const updateEventTypeSchema = eventTypeBodySchema.partial();

export const eventTypeListQuerySchema = z.object({
    search: z.string().trim().optional(),
});

export type CreateEventTypeBody = z.infer<typeof createEventTypeSchema>;
export type UpdateEventTypeBody = z.infer<typeof updateEventTypeSchema>;
export type EventTypeListQueryParams = z.infer<typeof eventTypeListQuerySchema>;
