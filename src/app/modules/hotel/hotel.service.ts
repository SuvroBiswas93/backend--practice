import { AppError, generateSlug } from '@/app/utils';
import { HOTEL_OWNER_PERMISSIONS, HOTEL_PERMISSIONS } from '@config';
import { prisma } from '@db';
import type { Prisma } from '../../../generated/prisma/client';
import type { CreateHotelInput, HotelListQuery, UpdateHotelInput } from './hotel.interface';

const ensureSlugIsAvailable = async (slug: string, excludeHotelId?: string) => {
    const existingHotel = await prisma.hotel.findUnique({
        where: { slug },
        select: { id: true },
    });

    if (existingHotel && existingHotel.id !== excludeHotelId) {
        throw new Error('Hotel with this name already exists');
    }
};

export const createHotel = async (data: CreateHotelInput, ownerId: string) => {
    const slug = generateSlug(data.name);
    await ensureSlugIsAvailable(slug);

    const createData: Prisma.HotelCreateInput = {
        slug,
        name: data.name,
        ...(data.description !== undefined && { description: data.description }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.locationLat !== undefined && { locationLat: data.locationLat }),
        ...(data.locationLng !== undefined && { locationLng: data.locationLng }),
        ...(data.logoUrl !== undefined && { logoUrl: data.logoUrl }),
        ...(data.faviconUrl !== undefined && { faviconUrl: data.faviconUrl }),
        ...(data.templateId !== undefined && { templateId: data.templateId }),
        ...(data.subscriptionId !== undefined && { subscriptionId: data.subscriptionId }),
        ...(data.address !== undefined && { address: { create: data.address } }),
        ...(data.socialLinks !== undefined && { socialLinks: { create: data.socialLinks } }),
        ...(data.domain !== undefined && { domain: { create: data.domain } }),
        ...(data.theme !== undefined && { theme: { create: data.theme } }),
    };

    return prisma.$transaction(async (tx) => {
        const hotel = await tx.hotel.create({ data: createData });

        await tx.user.update({
            where: { id: ownerId },
            data: { role: 'HOTEL_ADMIN' },
        });

        const defaultRoles = [
            {
                name: 'HOTEL_ADMIN',
                perms: [...HOTEL_OWNER_PERMISSIONS],
            },
            {
                name: 'HOTEL_MANAGER',
                perms: [...HOTEL_PERMISSIONS.RESERVATION, ...HOTEL_PERMISSIONS.ROOM, ...HOTEL_PERMISSIONS.STAFF, ...HOTEL_PERMISSIONS.REPORT],
            },
            {
                name: 'HOTEL_RECEPTIONIST',
                perms: [...HOTEL_PERMISSIONS.RESERVATION, ...HOTEL_PERMISSIONS.GUEST, 'room:read'],
            },
            {
                name: 'HOTEL_WAITER',
                perms: [...HOTEL_PERMISSIONS.RESERVATION, 'room:read', 'guest:read'],
            },
            {
                name: 'HOTEL_CASHIER',
                perms: [...HOTEL_PERMISSIONS.REPORT, ...HOTEL_PERMISSIONS.RESERVATION, 'guest:read'],
            },
            {
                name: 'VIEWER',
                perms: [...HOTEL_PERMISSIONS.VIEWER],
            },
        ];

        for (const roleDef of defaultRoles) {
            const linkedPerms = await tx.permission.findMany({
                where: { name: { in: roleDef.perms } },
                select: { id: true },
            });

            await tx.role.create({
                data: {
                    name: roleDef.name,
                    hotelId: hotel.id,
                    permissions: { connect: linkedPerms },
                },
            });
        }

        await tx.roleAssignment.deleteMany({
            where: { userId: ownerId, role: { name: 'VIEWER' } },
        });

        const adminRole = await tx.role.findFirst({
            where: { name: 'HOTEL_ADMIN', hotelId: hotel.id },
            select: { id: true },
        });

        if (adminRole) {
            await tx.roleAssignment.create({
                data: {
                    userId: ownerId,
                    roleId: adminRole.id,
                    hotelId: hotel.id,
                },
            });
        }

        return hotel;
    });
};

export const getHotels = async (query: HotelListQuery & { page?: number; limit?: number; search?: string; userId?: string; userRole?: string }) => {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const whereConditions: Prisma.HotelWhereInput = {
        deletedAt: null,
        ...(query.search && {
            OR: [
                { name: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
                { email: { contains: query.search, mode: 'insensitive' } },
                { phone: { contains: query.search, mode: 'insensitive' } },
            ],
        }),
    };

    if (query.userId && query.userRole !== 'SUPER_ADMIN') {
        const assignedHotelIds = await prisma.roleAssignment.findMany({
            where: { userId: query.userId, hotelId: { not: null } },
            select: { hotelId: true },
        });

        const hotelIds = assignedHotelIds
            .map((a) => a.hotelId)
            .filter((id): id is string => id !== null);

        if (hotelIds.length === 0) {
            return {
                data: [],
                pagination: {
                    page,
                    limit,
                    total: 0,
                    totalPages: 0,
                },
            };
        }

        whereConditions.id = { in: hotelIds };
    }

    const [hotels, total] = await Promise.all([
        prisma.hotel.findMany({
            where: whereConditions,
            skip,
            take: limit,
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
    return prisma.hotel.findFirst({
        where: { slug, deletedAt: null },
        include: {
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
    return prisma.hotel.findFirst({
        where: { id: hotelId, deletedAt: null },
        include: {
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
    const currentHotel = await prisma.hotel.findFirst({
        where: { id: hotelId, deletedAt: null },
    });

    if (!currentHotel) {
        throw new AppError(404, 'Hotel not found');
    }

    const nextSlug = data.name ? generateSlug(data.name) : currentHotel.slug;
    await ensureSlugIsAvailable(nextSlug, hotelId);

    const updateData: Prisma.HotelUpdateInput = {
        ...(data.name && { name: data.name, slug: nextSlug }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.locationLat !== undefined && { locationLat: data.locationLat }),
        ...(data.locationLng !== undefined && { locationLng: data.locationLng }),
        ...(data.logoUrl !== undefined && { logoUrl: data.logoUrl }),
        ...(data.faviconUrl !== undefined && { faviconUrl: data.faviconUrl }),
        ...(data.templateId !== undefined && { templateId: data.templateId }),
        ...(data.subscriptionId !== undefined && { subscriptionId: data.subscriptionId }),
        ...(data.address !== undefined && { address: { upsert: { create: data.address, update: data.address } } }),
        ...(data.socialLinks !== undefined && { socialLinks: { upsert: { create: data.socialLinks, update: data.socialLinks } } }),
        ...(data.domain !== undefined && { domain: { upsert: { create: data.domain, update: data.domain } } }),
        ...(data.theme !== undefined && { theme: { upsert: { create: data.theme, update: data.theme } } }),
    };

    return prisma.hotel.update({
        where: { id: hotelId },
        data: updateData,
    });
};

export const deleteHotel = async (hotelId: string) => {
    const hotel = await prisma.hotel.findFirst({
        where: { id: hotelId, deletedAt: null },
        select: { id: true },
    });

    if (!hotel) {
        throw new AppError(404, 'Hotel not found');
    }

    await prisma.hotel.update({
        where: { id: hotelId },
        data: {
            deletedAt: new Date(),
            status: 'INACTIVE',
        },
    });
};

export const hardDeleteHotel = async (hotelId: string) => {
    const hotel = await prisma.hotel.findFirst({
        where: { id: hotelId },
        select: {
            id: true,
            addressId: true,
            socialLinksId: true,
            domainId: true,
            themeId: true,
        },
    });

    if (!hotel) {
        throw new AppError(404, 'Hotel not found');
    }

    await prisma.$transaction(async (tx) => {
        if (hotel.addressId) {
            await tx.address.delete({ where: { id: hotel.addressId } });
        }
        if (hotel.socialLinksId) {
            await tx.socialLink.delete({ where: { id: hotel.socialLinksId } });
        }
        if (hotel.domainId) {
            await tx.domain.delete({ where: { id: hotel.domainId } });
        }
        if (hotel.themeId) {
            await tx.theme.delete({ where: { id: hotel.themeId } });
        }

        await tx.hotel.delete({ where: { id: hotelId } });
    });
};

export const publishHotel = async (hotelId: string) => {
    const hotel = await prisma.hotel.findFirst({
        where: { id: hotelId, deletedAt: null },
        select: { id: true },
    });

    if (!hotel) {
        throw new AppError(404, 'Hotel not found');
    }

    return prisma.hotel.update({
        where: { id: hotelId },
        data: { status: 'ACTIVE' },
    });
};

export const unpublishHotel = async (hotelId: string) => {
    const hotel = await prisma.hotel.findFirst({
        where: { id: hotelId, deletedAt: null },
        select: { id: true },
    });

    if (!hotel) {
        throw new AppError(404, 'Hotel not found');
    }

    return prisma.hotel.update({
        where: { id: hotelId },
        data: { status: 'INACTIVE' },
    });
};

export const hotelService = {
    createHotel,
    getHotels,
    getHotelBySlug,
    getHotelById,
    updateHotel,
    deleteHotel,
    hardDeleteHotel,
    publishHotel,
    unpublishHotel,
};
