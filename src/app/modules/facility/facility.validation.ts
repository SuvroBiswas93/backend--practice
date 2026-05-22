import { z } from 'zod';
import { FacilityAvailabilityStatus, FacilityType, PricingType } from './facility.interface';

export const facilityIdSchema = z.object({
    id: z.string().trim().uuid('Facility id must be a valid UUID'),
});

const pricingSchema = z.object({
    priceType: z.enum(PricingType),
    amount: z.coerce.number().nonnegative('Facility price cannot be negative'),
});

const openingHoursSchema = z
    .object({
        days: z.array(z.string().trim().max(20)).min(1, 'At least one day is required'),
        open: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Opening time must be in HH:MM format'),
        close: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Closing time must be in HH:MM format'),
    })
    .strict()
    .optional();

const facilityBodySchema = z.object({
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID'),
    type: z.enum(FacilityType),
    title: z.string().trim().min(3, 'Facility title must be at least 3 characters').max(160),
    description: z.string().trim().max(5000).nullable().optional(),
    images: z.array(z.url()).default([]),
    pricing: pricingSchema,
    availabilityStatus: z.enum(FacilityAvailabilityStatus).optional(),
    openingHours: openingHoursSchema,
});

export const createFacilitySchema = facilityBodySchema;

export const updateFacilitySchema = facilityBodySchema.partial().omit({ hotelId: true });

export const facilityListQuerySchema = z.object({
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID').optional(),
    type: z.enum(FacilityType).optional(),
    availabilityStatus: z.enum(FacilityAvailabilityStatus).optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
    search: z.string().trim().max(100).optional(),
});

export type CreateFacilityBody = z.infer<typeof createFacilitySchema>;
export type UpdateFacilityBody = z.infer<typeof updateFacilitySchema>;
export type FacilityListQueryParams = z.infer<typeof facilityListQuerySchema>;
