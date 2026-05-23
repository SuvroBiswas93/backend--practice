import { prisma } from '@/lib/prisma';
import type { Prisma } from '../../../generated/prisma/client';
import { HotelStatus, type CreateHotelInput, type HotelListQuery, type UpdateHotelInput } from './hotel.interface';

const createSlug = (name: string): string => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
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

const ensureSlugIsAvailable = async (slug: string, excludeHotelId?: string) => {
    const existingHotel = await prisma.hotel.findUnique({
        where: { slug },
        select: { id: true },
    });

    if (existingHotel && existingHotel.id !== excludeHotelId) {
        throw new Error('Hotel with this name already exists');
    }
};

export const createHotel = async (data: CreateHotelInput) => {
    await ensureUserExists(data.ownerId);

    const slug = createSlug(data.name);
    await ensureSlugIsAvailable(slug);

    const createData: Prisma.HotelUncheckedCreateInput = {
        ownerId: data.ownerId,
        slug,
        name: data.name,
        description: data.description ?? null,
        address: data.address ?? null,
        city: data.city ?? null,
        country: data.country ?? null,
        postalCode: data.postalCode ?? null,
        phone: data.phone ?? null,
        email: data.email ?? null,
        website: data.website ?? null,
        logoUrl: data.logoUrl ?? null,
        faviconUrl: data.faviconUrl ?? null,
        primaryColor: data.primaryColor ?? '#3B82F6',
        secondaryColor: data.secondaryColor ?? '#1E40AF',
        fontFamily: data.fontFamily ?? 'Inter',
        seoConfig: (data.seoConfig ?? {}) as Prisma.InputJsonValue,
        published: false,
        publishedAt: null,
        status: data.status ?? HotelStatus.ACTIVE,
        customDomain: null,
        domainVerified: false,
        vercelDomainId: null,
        planTier: 'STARTER',
        planExpiresAt: null,
    };

    return prisma.hotel.create({
        data: createData,
        include: {
            owner: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
        },
    });
};

export const getHotels = async (query: HotelListQuery & { page?: number; limit?: number; search?: string }) => {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const whereConditions: Prisma.HotelWhereInput = {
        ...(query.ownerId && { ownerId: query.ownerId }),
        ...(query.status && { status: query.status }),
        ...(query.city && { city: query.city }),
        ...(query.published !== undefined && { published: query.published }),
        ...(query.search && {
            OR: [
                { name: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
                { city: { contains: query.search, mode: 'insensitive' } },
            ],
        }),
    };

    const [hotels, total] = await Promise.all([
        prisma.hotel.findMany({
            where: whereConditions,
            skip,
            take: limit,
            include: {
                owner: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        }),
        prisma.hotel.count({ where: whereConditions }),
    ]);

    return {
        data: hotels,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getHotelBySlug = async (slug: string) => {
    return prisma.hotel.findUnique({
        where: { slug },
        include: {
            owner: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
            rooms: {
                select: {
                    id: true,
                    title: true,
                },
            },
            events: {
                select: {
                    id: true,
                    title: true,
                },
            },
            eventHalls: {
                select: {
                    id: true,
                    name: true,
                },
            },
            analytics: {
                select: {
                    id: true,
                    totalRevenue: true,
                },
            },
        },
    });
};

export const getHotelById = async (hotelId: string) => {
    return prisma.hotel.findUnique({
        where: { id: hotelId },
        include: {
            owner: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
            rooms: {
                select: {
                    id: true,
                    title: true,
                },
            },
            events: {
                select: {
                    id: true,
                    title: true,
                },
            },
            eventHalls: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });
};

export const updateHotel = async (hotelId: string, data: UpdateHotelInput) => {
    const currentHotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
    });

    if (!currentHotel) {
        throw new Error('Hotel not found');
    }

    const nextSlug = data.name ? createSlug(data.name) : currentHotel.slug;
    await ensureSlugIsAvailable(nextSlug, hotelId);

    const updateData: Prisma.HotelUncheckedUpdateInput = {
        ...(data.name && { name: data.name, slug: nextSlug }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.address !== undefined && { address: data.address }),
        ...(data.city !== undefined && { city: data.city }),
        ...(data.country !== undefined && { country: data.country }),
        ...(data.postalCode !== undefined && { postalCode: data.postalCode }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.website !== undefined && { website: data.website }),
        ...(data.logoUrl !== undefined && { logoUrl: data.logoUrl }),
        ...(data.faviconUrl !== undefined && { faviconUrl: data.faviconUrl }),
        ...(data.primaryColor && { primaryColor: data.primaryColor }),
        ...(data.secondaryColor && { secondaryColor: data.secondaryColor }),
        ...(data.fontFamily && { fontFamily: data.fontFamily }),
        ...(data.seoConfig !== undefined && { seoConfig: data.seoConfig as Prisma.InputJsonValue }),
        ...(data.status && { status: data.status }),
    };

    return prisma.hotel.update({
        where: { id: hotelId },
        data: updateData,
        include: {
            owner: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
        },
    });
};

export const deleteHotel = async (hotelId: string) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        select: {
            id: true,
            rooms: { select: { id: true } },
            events: { select: { id: true } },
        },
    });

    if (!hotel) {
        throw new Error('Hotel not found');
    }

    if (hotel.rooms.length > 0 || hotel.events.length > 0) {
        throw new Error('Cannot delete hotel with associated rooms or events');
    }

    await prisma.hotel.delete({
        where: { id: hotelId },
    });
};

export const publishHotel = async (hotelId: string) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
    });

    if (!hotel) {
        throw new Error('Hotel not found');
    }

    return prisma.hotel.update({
        where: { id: hotelId },
        data: {
            published: true,
            publishedAt: new Date(),
        },
        include: {
            owner: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
        },
    });
};

export const unpublishHotel = async (hotelId: string) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
    });

    if (!hotel) {
        throw new Error('Hotel not found');
    }

    return prisma.hotel.update({
        where: { id: hotelId },
        data: {
            published: false,
            publishedAt: null,
        },
        include: {
            owner: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
        },
    });
};

export const hotelService = {
    createHotel,
    getHotels,
    getHotelBySlug,
    getHotelById,
    updateHotel,
    deleteHotel,
    publishHotel,
    unpublishHotel,
};
