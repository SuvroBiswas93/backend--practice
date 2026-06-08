import { prisma } from '@/lib/prisma';
import type { Prisma } from '../../../generated/prisma/client';
import type { CreateHotelInput, HotelListQuery, UpdateHotelInput } from './hotel.interface';
import type { UserRole } from '@/generated/prisma/enums';
import { HOTEL_PERMISSIONS } from '@config/permissions';
import type { TPrisma } from '@db';
import { log } from 'node:console';

const createSlug = (name: string): string => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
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

// export const createHotel = async (data: CreateHotelInput) => {
//     const slug = createSlug(data.name);
//     await ensureSlugIsAvailable(slug);

//     const createData: Prisma.HotelUncheckedCreateInput = {
//         slug,
//         name: data.name,
//         description: data.description,
//         addressId: data.addressId,
//         phone: data.phone,
//         email: data.email,
//         locationLat: data.locationLat,
//         locationLng: data.locationLng,
//         logoUrl: data.logoUrl,
//         faviconUrl: data.faviconUrl,
//         templateId: data.templateId,
//         socialLinksId: data.socialLinksId,
//         domainId: data.domainId,
//         subscriptionId: data.subscriptionId,
//         themeId: data.themeId,
//     };

//     return prisma.hotel.create({
//         data: createData,
//     });
// };




async function createHotelWithDefaultRoles(ownerId: string, hotelData: any) {
      console.log({ hotelData })

    return prisma.$transaction(async (tx) => {
        const hotel = await tx.hotel.create({ data: hotelData });

        const ownerRole = await tx.role.findUnique({
           where: {
            name: 'HOTEL_OWNER'
           }
        });

        // const defaultRoles = [
        //     {
        //         name: 'HOTEL_ADMIN',
        //         perms: ['*'],
        //     },
        //     {
        //         name: 'MANAGER',
        //         perms: [...HOTEL_PERMISSIONS.RESERVATION, ...HOTEL_PERMISSIONS.ROOM, ...HOTEL_PERMISSIONS.STAFF, ...HOTEL_PERMISSIONS.REPORT],
        //     },
        //     {
        //         name: 'RECEPTIONIST',
        //         perms: [...HOTEL_PERMISSIONS.RESERVATION, ...HOTEL_PERMISSIONS.GUEST, 'room:read'],
        //     },
        // ];

        // for (const roleDef of defaultRoles) {
        //     const linkedPerms = await tx.permission.findMany({
        //         where: { name: { in: roleDef.perms } },
        //         select: { id: true },
        //     });

        //     await tx.role.create({
        //         data: {
        //             name: "HOTEL_OWNER",
        //             hotelId: hotel.id,
        //             permissions: { connect: linkedPerms },
        //             assignments: {
        //                 create: { userId: ownerId, hotelId: hotel.id },
        //             },
        //         },
        //     });
        // }

        // return hotel;
    });
}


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
            roomTypes: {
                select: {
                    id: true,
                    name: true,
                },
            },
            events: {
                select: {
                    id: true,
                    title: true,
                },
            },
            Halls: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });
};

export const getHotelById = async (hotelId: string) => {
    return prisma.hotel.findUnique({
        where: { id: hotelId },
        include: {
            roomTypes: {
                select: {
                    id: true,
                    name: true,
                },
            },
            events: {
                select: {
                    id: true,
                    title: true,
                },
            },
            Halls: {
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
            roomTypes: { select: { id: true } },
            events: { select: { id: true } },
        },
    });

    if (!hotel) {
        throw new Error('Hotel not found');
    }

    if (hotel.roomTypes.length > 0 || hotel.events.length > 0) {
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
    createHotel:createHotelWithDefaultRoles,
    getHotels,
    getHotelBySlug,
    getHotelById,
    updateHotel,
    deleteHotel,
    publishHotel,
    unpublishHotel,
};
