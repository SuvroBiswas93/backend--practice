import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const eventStatusIdSchema = z.object({
    id: uuidSchema('Event status id'),
});

const eventStatusBodySchema = z.object({
    name: z.string().trim().min(1, 'Name is required').max(100),
});

export const createEventStatusSchema = eventStatusBodySchema;

export const updateEventStatusSchema = eventStatusBodySchema.partial();

export const eventStatusListQuerySchema = z.object({
    search: z.string().trim().optional(),
});

export type CreateEventStatusBody = z.infer<typeof createEventStatusSchema>;
export type UpdateEventStatusBody = z.infer<typeof updateEventStatusSchema>;
export type EventStatusListQueryParams = z.infer<typeof eventStatusListQuerySchema>;
