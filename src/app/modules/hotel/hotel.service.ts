import { generateSlug } from '@/app/utils';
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

    const createData: Prisma.HotelUncheckedCreateInput = {
        slug,
        name: data.name,
        ...(data.description !== undefined && { description: data.description }),
        ...(data.addressId !== undefined && { addressId: data.addressId }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.locationLat !== undefined && { locationLat: data.locationLat }),
        ...(data.locationLng !== undefined && { locationLng: data.locationLng }),
        ...(data.logoUrl !== undefined && { logoUrl: data.logoUrl }),
        ...(data.faviconUrl !== undefined && { faviconUrl: data.faviconUrl }),
        ...(data.templateId !== undefined && { templateId: data.templateId }),
        ...(data.socialLinksId !== undefined && { socialLinksId: data.socialLinksId }),
        ...(data.domainId !== undefined && { domainId: data.domainId }),
        ...(data.subscriptionId !== undefined && { subscriptionId: data.subscriptionId }),
        ...(data.themeId !== undefined && { themeId: data.themeId }),
    };

    return prisma.$transaction(async (tx) => {
        const hotel = await tx.hotel.create({ data: createData });

        await tx.user.update({
            where: { id: ownerId },
            data: { role: 'HOTEL_OWNER' },
        });

        const defaultRoles = [
            {
                name: 'HOTEL_ADMIN',
                perms: [...HOTEL_OWNER_PERMISSIONS],
            },
            {
                name: 'MANAGER',
                perms: [...HOTEL_PERMISSIONS.RESERVATION, ...HOTEL_PERMISSIONS.ROOM, ...HOTEL_PERMISSIONS.STAFF, ...HOTEL_PERMISSIONS.REPORT],
            },
            {
                name: 'RECEPTIONIST',
                perms: [...HOTEL_PERMISSIONS.RESERVATION, ...HOTEL_PERMISSIONS.GUEST, 'room:read'],
            },
        ];

        for (const roleDef of defaultRoles) {
            const linkedPerms = await tx.permission.findMany({
                where: { name: { in: roleDef.perms } },
                select: { id: true },
            });

            const role = await tx.role.create({
                data: {
                    name: roleDef.name,
                    hotelId: hotel.id,
                    permissions: { connect: linkedPerms },
                },
            });

            if (roleDef.name === 'HOTEL_ADMIN') {
                await tx.roleAssignment.create({
                    data: {
                        userId: ownerId,
                        roleId: role.id,
                        hotelId: hotel.id,
                    },
                });
            }
        }

        return hotel;
    });
};

export const getHotels = async (query: HotelListQuery & { page?: number; limit?: number; search?: string }) => {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const whereConditions: Prisma.HotelWhereInput = {
        ...(query.search && {
            OR: [
                { name: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
                { email: { contains: query.search, mode: 'insensitive' } },
                { phone: { contains: query.search, mode: 'insensitive' } },
            ],
        }),
    };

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
    return prisma.hotel.findUnique({
        where: { slug },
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
    return prisma.hotel.findUnique({
        where: { id: hotelId },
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
    const currentHotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
    });

    if (!currentHotel) {
        throw new Error('Hotel not found');
    }

    const nextSlug = data.name ? generateSlug(data.name) : currentHotel.slug;
    await ensureSlugIsAvailable(nextSlug, hotelId);

    const updateData: Prisma.HotelUncheckedUpdateInput = {
        ...(data.name && { name: data.name, slug: nextSlug }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.addressId !== undefined && { addressId: data.addressId }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.locationLat !== undefined && { locationLat: data.locationLat }),
        ...(data.locationLng !== undefined && { locationLng: data.locationLng }),
        ...(data.logoUrl !== undefined && { logoUrl: data.logoUrl }),
        ...(data.faviconUrl !== undefined && { faviconUrl: data.faviconUrl }),
        ...(data.templateId !== undefined && { templateId: data.templateId }),
        ...(data.socialLinksId !== undefined && { socialLinksId: data.socialLinksId }),
        ...(data.domainId !== undefined && { domainId: data.domainId }),
        ...(data.subscriptionId !== undefined && { subscriptionId: data.subscriptionId }),
        ...(data.themeId !== undefined && { themeId: data.themeId }),
    };

    return prisma.hotel.update({
        where: { id: hotelId },
        data: updateData,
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

    return hotel;
};

export const unpublishHotel = async (hotelId: string) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
    });

    if (!hotel) {
        throw new Error('Hotel not found');
    }

    return hotel;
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
