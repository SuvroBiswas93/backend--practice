import { z } from 'zod';
import { GalleryType, MediaType } from './gallery.interface';

export const galleryIdSchema = z.object({
    id: z.string().trim().uuid('Gallery id must be a valid UUID'),
});

const galleryBodySchema = z.object({
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID'),
    type: z.enum([GalleryType.HOTEL, GalleryType.ROOM, GalleryType.EVENT, GalleryType.FACILITY]),
    mediaType: z.enum([MediaType.IMAGE, MediaType.VIDEO, MediaType.TOUR_360]),
    url: z.string().url('URL must be a valid URL'),
    publicId: z.string().trim().optional(),
    caption: z.string().trim().max(500).optional(),
    altText: z.string().trim().max(200).optional(),
});

export const createGallerySchema = galleryBodySchema;
export const updateGallerySchema = galleryBodySchema.partial().omit({ hotelId: true });

export const galleryListQuerySchema = z.object({
    hotelId: z.string().trim().uuid('Hotel id must be a valid UUID').optional(),
    type: z.enum([GalleryType.HOTEL, GalleryType.ROOM, GalleryType.EVENT, GalleryType.FACILITY]).optional(),
    mediaType: z.enum([MediaType.IMAGE, MediaType.VIDEO, MediaType.TOUR_360]).optional(),
    uploadedBy: z.string().trim().uuid('User id must be a valid UUID').optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    sortBy: z.enum(['createdAt', 'updatedAt']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateGalleryBody = z.infer<typeof createGallerySchema>;
export type UpdateGalleryBody = z.infer<typeof updateGallerySchema>;
export type GalleryListQueryParams = z.infer<typeof galleryListQuerySchema>;
