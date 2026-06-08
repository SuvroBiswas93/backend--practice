import { z } from 'zod';

export const hotelIdSchema = z.object({
    id: z.string().trim().uuid('Hotel id must be a valid UUID'),
});

export const hotelSlugSchema = z.object({
    slug: z.string().trim().min(1, 'Hotel slug is required'),
});

const hotelBodySchema = z.object({
    name: z.string().trim().min(3, 'Hotel name must be at least 3 characters').max(160),
    description: z.string().trim().min(1, 'Description is required').max(5000).optional(),
    addressId: z.uuid('Address id must be a valid UUID').optional(),
    phone: z.string().trim().min(1, 'Phone is required').max(30).optional(),
    email: z.email('Invalid email format').optional(),
    locationLat: z.coerce.number().min(-90).max(90).optional(),
    locationLng: z.coerce.number().min(-180).max(180).optional(),
    logoUrl: z.url('Invalid logo URL').optional(),
    faviconUrl: z.url('Invalid favicon URL').optional(),
    templateId: z.uuid('Template id must be a valid UUID').optional(),
    socialLinksId: z.uuid('Social links id must be a valid UUID').optional(),
    domainId: z.uuid('Domain id must be a valid UUID').optional(),
    subscriptionId: z.uuid('Subscription id must be a valid UUID').optional(),
    themeId: z.uuid('Theme id must be a valid UUID').optional(),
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
