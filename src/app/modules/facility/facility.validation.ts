import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const facilityIdSchema = z.object({
    id: uuidSchema('Facility id'),
});

const facilityBodySchema = z.object({
    hotelId: uuidSchema('Hotel id'),
    name: z.string().trim().min(1, 'Facility name is required').max(100),
});

export const createFacilitySchema = facilityBodySchema;

export const updateFacilitySchema = facilityBodySchema.omit({ hotelId: true }).partial();

export const facilityListQuerySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    search: z.string().trim().optional(),
});

export type CreateFacilityBody = z.infer<typeof createFacilitySchema>;
export type UpdateFacilityBody = z.infer<typeof updateFacilitySchema>;
export type FacilityListQueryParams = z.infer<typeof facilityListQuerySchema>;
