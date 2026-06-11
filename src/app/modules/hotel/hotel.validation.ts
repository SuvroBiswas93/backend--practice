import { z } from 'zod';

export const hotelIdSchema = z.object({
    id: z.uuid('Hotel id must be a valid UUID'),
});

export const hotelSlugSchema = z.object({
    slug: z.string().trim().min(1, 'Hotel slug is required'),
});

const addressSchema = z.object({
    street: z.string().trim().min(1, 'Street is required').max(255),
    city: z.string().trim().min(1, 'City is required').max(100),
    state: z.string().trim().max(100).optional(),
    postalCode: z.string().trim().max(20).optional(),
    country: z.string().trim().min(1, 'Country is required').max(100),
});

const socialLinksSchema = z.object({
    facebook: z.string().url('Invalid Facebook URL').optional(),
    instagram: z.string().url('Invalid Instagram URL').optional(),
    twitter: z.string().url('Invalid Twitter URL').optional(),
    linkedin: z.string().url('Invalid LinkedIn URL').optional(),
    youtube: z.string().url('Invalid YouTube URL').optional(),
});

const domainSchema = z.object({
    domainName: z.string().trim().min(1, 'Domain name is required').max(255),
    isVerified: z.boolean().optional(),
});

const themeSchema = z.object({
    primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color'),
    secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color'),
    fontFamily: z.string().trim().min(1, 'Font family is required').max(50),
});

const hotelBodySchema = z.object({
    name: z.string().trim().min(3, 'Hotel name must be at least 3 characters').max(160),
    description: z.string().trim().max(5000).optional(),
    address: addressSchema.optional(),
    phone: z.string().trim().max(30).optional(),
    email: z.email('Invalid email format').optional(),
    locationLat: z.coerce.number().min(-90).max(90).optional(),
    locationLng: z.coerce.number().min(-180).max(180).optional(),
    logoUrl: z.url('Invalid logo URL').optional(),
    faviconUrl: z.url('Invalid favicon URL').optional(),
    socialLinks: socialLinksSchema.optional(),
    domain: domainSchema.optional(),
    theme: themeSchema.optional(),
    templateId: z.uuid('Template id must be a valid UUID').optional(),
    subscriptionId: z.uuid('Subscription id must be a valid UUID').optional(),
});

export const createHotelSchema = hotelBodySchema;

export const updateHotelSchema = hotelBodySchema.partial();

export const hotelListQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
    search: z.string().trim().max(100).optional(),
});

export type CreateHotelBody = z.infer<typeof createHotelSchema>;
export type UpdateHotelBody = z.infer<typeof updateHotelSchema>;
export type HotelListQueryParams = z.infer<typeof hotelListQuerySchema>;
