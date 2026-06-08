import { FacilityType } from '@/generated/prisma/enums';
import { z } from 'zod';

export const facilityIdSchema = z.object({
    id: z.string().trim().uuid('Facility id must be a valid UUID'),
});

const facilityBodySchema = z.object({
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID'),
    type: z.nativeEnum(FacilityType),
    title: z.string().trim().min(3, 'Facility title must be at least 3 characters').max(160),
    priceType: z.string().trim(),
    price: z.coerce.number().nonnegative('Facility price cannot be negative'),
});

export const createFacilitySchema = facilityBodySchema;

export const updateFacilitySchema = facilityBodySchema.partial().omit({ hotelId: true });

export const facilityListQuerySchema = z.object({
    hotelId: z.uuid('Hotel id must be a valid UUID').optional(),
    type: z.enum(FacilityType).optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
    search: z.string().trim().max(100).optional(),
});

export type CreateFacilityBody = z.infer<typeof createFacilitySchema>;
export type UpdateFacilityBody = z.infer<typeof updateFacilitySchema>;
export type FacilityListQueryParams = z.infer<typeof facilityListQuerySchema>;
