import { z } from 'zod';
import { AvailabilityStatus } from './event-hall-availability.interface';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);
const dateSchema = z.coerce.date();

export const eventHallAvailabilityIdSchema = z.object({
    id: uuidSchema('Event hall availability id'),
});

const eventHallAvailabilityBodySchema = z.object({
    hallId: uuidSchema('Event hall id'),
    startDate: dateSchema,
    endDate: dateSchema,
    status: z.enum(AvailabilityStatus),
});

export const createEventHallAvailabilitySchema = eventHallAvailabilityBodySchema.refine((data) => data.endDate > data.startDate, {
    path: ['endDate'],
    message: 'End date must be after start date',
});

export const updateEventHallAvailabilitySchema = eventHallAvailabilityBodySchema
    .partial()
    .refine(
        (data) => {
            if (data.startDate && data.endDate) {
                return data.endDate > data.startDate;
            }
            return true;
        },
        {
            path: ['endDate'],
            message: 'End date must be after start date',
        },
    );

export const eventHallAvailabilityListQuerySchema = z.object({
    hallId: uuidSchema('Event hall id').optional(),
    status: z.enum(AvailabilityStatus).optional(),
});

export type CreateEventHallAvailabilityBody = z.infer<typeof createEventHallAvailabilitySchema>;
export type UpdateEventHallAvailabilityBody = z.infer<typeof updateEventHallAvailabilitySchema>;
export type EventHallAvailabilityListQueryParams = z.infer<typeof eventHallAvailabilityListQuerySchema>;
