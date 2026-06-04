import { z } from 'zod';

export const hotelIdSchema = z.object({
    id: z.string().trim().uuid('Hotel id must be a valid UUID'),
});

export const hotelSlugSchema = z.object({
    slug: z.string().trim().min(1, 'Hotel slug is required'),
});

const hotelBodySchema = z.object({
    name: z.string().trim().min(3, 'Hotel name must be at least 3 characters').max(160),
    description: z.string().trim().min(1, 'Description is required').max(5000),
    addressId: z.string().trim().uuid('Address id must be a valid UUID'),
    phone: z.string().trim().min(1, 'Phone is required').max(30),
    email: z.string().email('Invalid email format'),
    locationLat: z.coerce.number().min(-90).max(90),
    locationLng: z.coerce.number().min(-180).max(180),
    logoUrl: z.url('Invalid logo URL'),
    faviconUrl: z.url('Invalid favicon URL'),
    templateId: z.string().trim().uuid('Template id must be a valid UUID'),
    socialLinksId: z.string().trim().uuid('Social links id must be a valid UUID'),
    domainId: z.string().trim().uuid('Domain id must be a valid UUID'),
    subscriptionId: z.string().trim().uuid('Subscription id must be a valid UUID'),
    themeId: z.string().trim().uuid('Theme id must be a valid UUID'),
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
