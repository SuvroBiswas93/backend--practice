import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const eventHallFacilityIdSchema = z.object({
    hallId: uuidSchema('Event hall id'),
    facilityId: uuidSchema('Facility id'),
});

const eventHallFacilityBodySchema = z.object({
    hallId: uuidSchema('Event hall id'),
    facilityId: uuidSchema('Facility id'),
});

export const createEventHallFacilitySchema = eventHallFacilityBodySchema;

export const eventHallFacilityListQuerySchema = z.object({
    hallId: uuidSchema('Event hall id').optional(),
    facilityId: uuidSchema('Facility id').optional(),
});

export type CreateEventHallFacilityBody = z.infer<typeof createEventHallFacilitySchema>;
export type EventHallFacilityListQueryParams = z.infer<typeof eventHallFacilityListQuerySchema>;
