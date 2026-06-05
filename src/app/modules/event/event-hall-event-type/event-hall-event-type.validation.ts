import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const eventHallEventTypeIdSchema = z.object({
    hallId: uuidSchema('Event hall id'),
    typeId: uuidSchema('Event type id'),
});

const eventHallEventTypeBodySchema = z.object({
    hallId: uuidSchema('Event hall id'),
    typeId: uuidSchema('Event type id'),
});

export const createEventHallEventTypeSchema = eventHallEventTypeBodySchema;

export const eventHallEventTypeListQuerySchema = z.object({
    hallId: uuidSchema('Event hall id').optional(),
    typeId: uuidSchema('Event type id').optional(),
});

export type CreateEventHallEventTypeBody = z.infer<typeof createEventHallEventTypeSchema>;
export type EventHallEventTypeListQueryParams = z.infer<typeof eventHallEventTypeListQuerySchema>;
