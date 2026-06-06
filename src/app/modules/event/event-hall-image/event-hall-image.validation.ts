import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);
const imageUrlSchema = z.string().trim().url('Image must be a valid URL');

export const eventHallImageIdSchema = z.object({
    id: uuidSchema('Event hall image id'),
});

const eventHallImageBodySchema = z.object({
    hallId: uuidSchema('Event hall id'),
    imageUrl: imageUrlSchema,
});

export const createEventHallImageSchema = eventHallImageBodySchema;

export const updateEventHallImageSchema = eventHallImageBodySchema.partial();

export const eventHallImageListQuerySchema = z.object({
    hallId: uuidSchema('Event hall id').optional(),
});

export type CreateEventHallImageBody = z.infer<typeof createEventHallImageSchema>;
export type UpdateEventHallImageBody = z.infer<typeof updateEventHallImageSchema>;
export type EventHallImageListQueryParams = z.infer<typeof eventHallImageListQuerySchema>;
