import { FacilityType } from '@/generated/prisma/enums';
import { z } from 'zod';

export const facilityIdSchema = z.object({
    id: z.uuid('Facility id must be a valid UUID'),
});

const facilityBodySchema = z.object({
    hotelId: z.uuid('Hotel id must be a valid UUID'),
    name: z.string().trim().min(2, 'Facility name must be at least 2 characters').max(100),
});

export const createFacilitySchema = facilityBodySchema;

export const updateFacilitySchema = facilityBodySchema.partial().omit({ hotelId: true });

export const facilityListQuerySchema = z.object({
    hotelId: z.uuid('Hotel id must be a valid UUID').optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
    search: z.string().trim().max(100).optional(),
});

export type CreateFacilityBody = z.infer<typeof createFacilitySchema>;
export type UpdateFacilityBody = z.infer<typeof updateFacilitySchema>;
export type FacilityListQueryParams = z.infer<typeof facilityListQuerySchema>;
