import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';

import type {
    CreateGalleryInput,
    GalleryListQuery,
    GalleryListResponse,
    GalleryResponse,
    UpdateGalleryInput,
    GalleryType,
} from './gallery.interface';

const createSlug = (caption: string): string => {
    return caption
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

const ensureHotelExists = async (hotelId: string) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        select: { id: true },
    });

    if (!hotel) {
        throw new Error('Hotel not found');
    }
};

const ensureUserExists = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
    });

    if (!user) {
        throw new Error('User not found');
    }
};

export const createGallery = async (data: CreateGalleryInput, uploadedBy: string) => {
    await ensureHotelExists(data.hotelId);
    await ensureUserExists(uploadedBy);

    const createData: Prisma.GalleryUncheckedCreateInput = {
        hotelId: data.hotelId,
        type: data.type,
        mediaType: data.mediaType,
        url: data.url,
        publicId: data.publicId,
        caption: data.caption,
        altText: data.altText,
        uploadedBy,
    };

    const gallery = await prisma.gallery.create({
        data: createData,
        include: {
            hotel: {
                select: { id: true, name: true, slug: true },
            },
            user: {
                select: { id: true, firstName: true, lastName: true, email: true },
            },
        },
    });

    return gallery;
};

export const getGalleries = async (query: GalleryListQuery) => {
    const {
        hotelId,
        type,
        mediaType,
        uploadedBy,
        page = 1,
        limit = 10,
        sortBy = 'createdAt',
        sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;
    const orderBy: Prisma.GalleryOrderByWithRelationInput = {
        [sortBy]: sortOrder,
    };

    const where: Prisma.GalleryWhereInput = {
        ...(hotelId && { hotelId }),
        ...(type && { type }),
        ...(mediaType && { mediaType }),
        ...(uploadedBy && { uploadedBy }),
    };

    const [galleries, total] = await Promise.all([
        prisma.gallery.findMany({
            where,
            orderBy,
            skip,
            take: limit,
            include: {
                hotel: {
                    select: { id: true, name: true, slug: true },
                },
                user: {
                    select: { id: true, firstName: true, lastName: true, email: true },
                },
            },
        }),
        prisma.gallery.count({ where }),
    ]);

    const response: GalleryListResponse = {
        items: galleries,
        pagination: {
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        },
    };

    return response;
};

export const getGalleryById = async (galleryId: string) => {
    const gallery = await prisma.gallery.findUnique({
        where: { id: galleryId },
        include: {
            hotel: {
                select: { id: true, name: true, slug: true },
            },
            user: {
                select: { id: true, firstName: true, lastName: true, email: true },
            },
        },
    });

    if (!gallery) {
        throw new Error('Gallery not found');
    }

    return gallery;
};

export const updateGallery = async (galleryId: string, data: UpdateGalleryInput) => {
    const gallery = await prisma.gallery.findUnique({
        where: { id: galleryId },
        select: { id: true, hotelId: true },
    });

    if (!gallery) {
        throw new Error('Gallery not found');
    }

    const updateData: Prisma.GalleryUncheckedUpdateInput = {
        ...(data.type && { type: data.type }),
        ...(data.mediaType && { mediaType: data.mediaType }),
        ...(data.url && { url: data.url }),
        ...(data.publicId !== undefined && { publicId: data.publicId }),
        ...(data.caption !== undefined && { caption: data.caption }),
        ...(data.altText !== undefined && { altText: data.altText }),
    };

    const updated = await prisma.gallery.update({
        where: { id: galleryId },
        data: updateData,
        include: {
            hotel: {
                select: { id: true, name: true, slug: true },
            },
            user: {
                select: { id: true, firstName: true, lastName: true, email: true },
            },
        },
    });

    return updated;
};

export const deleteGallery = async (galleryId: string) => {
    const gallery = await prisma.gallery.findUnique({
        where: { id: galleryId },
        select: { id: true, publicId: true },
    });

    if (!gallery) {
        throw new Error('Gallery not found');
    }

    // Delete from database
    await prisma.gallery.delete({
        where: { id: galleryId },
    });

    // Note: If using Cloudinary, you should delete the image from Cloudinary here
    // using the publicId: await cloudinary.uploader.destroy(gallery.publicId)

    return gallery;
};

export const deleteGalleriesByHotel = async (hotelId: string) => {
    // Get all galleries with publicIds for potential Cloudinary cleanup
    const galleries = await prisma.gallery.findMany({
        where: { hotelId },
        select: { id: true, publicId: true },
    });

    // Delete from database
    await prisma.gallery.deleteMany({
        where: { hotelId },
    });

    // Note: If using Cloudinary, delete all images from Cloudinary here

    return galleries;
};

export const getGalleriesByType = async (hotelId: string, type: GalleryType, limit?: number) => {
    return prisma.gallery.findMany({
        where: {
            hotelId,
            type,
        },
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
            hotel: {
                select: { id: true, name: true },
            },
            user: {
                select: { id: true, firstName: true, lastName: true },
            },
        },
    });
};

export const countGalleriesByHotel = async (hotelId: string) => {
    return prisma.gallery.count({
        where: { hotelId },
    });
};
