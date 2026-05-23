import { z } from 'zod';
import { HotelStatus } from './hotel.interface';

export const hotelIdSchema = z.object({
    id: z.string().trim().uuid('Hotel id must be a valid UUID'),
});

export const hotelSlugSchema = z.object({
    slug: z.string().trim().min(1, 'Hotel slug is required'),
});

const seoConfigSchema = z
    .object({
        metaTitle: z.string().trim().max(160).optional(),
        metaDescription: z.string().trim().max(160).optional(),
        metaKeywords: z.string().trim().max(200).optional(),
        ogImage: z.url().optional(),
    })
    .strict()
    .optional();

const hotelBodySchema = z.object({
    ownerId: z.string().trim().uuid('Owner id must be a valid UUID'),
    name: z.string().trim().min(3, 'Hotel name must be at least 3 characters').max(160),
    description: z.string().trim().max(5000).nullable().optional(),
    address: z.string().trim().max(500).nullable().optional(),
    city: z.string().trim().max(100).nullable().optional(),
    country: z.string().trim().max(100).nullable().optional(),
    postalCode: z.string().trim().max(20).nullable().optional(),
    phone: z.string().trim().max(30).nullable().optional(),
    email: z.string().email('Invalid email format').nullable().optional(),
    website: z.url('Invalid website URL').nullable().optional(),
    logoUrl: z.url('Invalid logo URL').nullable().optional(),
    faviconUrl: z.url('Invalid favicon URL').nullable().optional(),
    primaryColor: z
        .string()
        .regex(/^#[0-9A-F]{6}$/i, 'Primary color must be a valid hex color')
        .optional()
        .default('#3B82F6'),
    secondaryColor: z
        .string()
        .regex(/^#[0-9A-F]{6}$/i, 'Secondary color must be a valid hex color')
        .optional()
        .default('#1E40AF'),
    fontFamily: z.string().trim().max(50).optional().default('Inter'),
    seoConfig: seoConfigSchema,
    status: z.enum(HotelStatus).optional(),
});

export const createHotelSchema = hotelBodySchema;

export const updateHotelSchema = hotelBodySchema.partial().omit({ ownerId: true });

export const hotelListQuerySchema = z.object({
    ownerId: z.string().trim().uuid('Owner id must be a valid UUID').optional(),
    status: z.enum(HotelStatus).optional(),
    city: z.string().trim().max(100).optional(),
    published: z
        .enum(['true', 'false'])
        .transform((value) => value === 'true')
        .optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
    search: z.string().trim().max(100).optional(),
});

export type CreateHotelBody = z.infer<typeof createHotelSchema>;
export type UpdateHotelBody = z.infer<typeof updateHotelSchema>;
export type HotelListQueryParams = z.infer<typeof hotelListQuerySchema>;
