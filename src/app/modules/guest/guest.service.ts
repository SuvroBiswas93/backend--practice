import { prisma } from '@db';
import { AppError } from '@utils';
import type { Prisma } from '../../../generated/prisma/client';
import type { CreateGuestInput, GuestListQuery, UpdateGuestInput } from './guest.interface';

const guestSelect = {
    id: true,
    hotelId: true,
    firstName: true,
    lastName: true,
    email: true,
    phone: true,
    nationality: true,
    passportNumber: true,
} satisfies Prisma.GuestSelect;

const ensureUniqueEmail = async (hotelId: string | null, email: string, excludeId?: string) => {
    const where: Prisma.GuestWhereInput = {
        email,
        ...(excludeId && { NOT: { id: excludeId } }),
    };

    if (hotelId) {
        where.hotelId = hotelId;
    }

    const existing = await prisma.guest.findFirst({
        where,
        select: { id: true },
    });

    if (existing) {
        throw new AppError(409, 'Guest with this email already exists' + (hotelId ? ' for this hotel' : ''));
    }
};

const assertGuestBelongsToHotel = async (id: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.guest.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!exists) throw new AppError(404, 'Guest not found');
        return exists;
    }

    const guest = await prisma.guest.findFirst({
        where: { id, hotelId },
        select: guestSelect,
    });

    if (!guest) {
        throw new AppError(404, 'Guest not found');
    }

    return guest;
};

export const createGuest = async (hotelId: string, data: CreateGuestInput) => {
    await ensureUniqueEmail(hotelId, data.email);

    const createData: Prisma.GuestUncheckedCreateInput = {
        hotelId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        ...(data.nationality && { nationality: data.nationality }),
        ...(data.passportNumber && { passportNumber: data.passportNumber }),
    };

    return prisma.guest.create({
        data: createData,
        select: guestSelect,
    });
};

export const getGuests = async (hotelId: string | null, query: GuestListQuery) => {
    return prisma.guest.findMany({
        where: {
            ...(hotelId && { hotelId }),
            ...(query.search && {
                OR: [
                    { firstName: { contains: query.search, mode: 'insensitive' } },
                    { lastName: { contains: query.search, mode: 'insensitive' } },
                    { email: { contains: query.search, mode: 'insensitive' } },
                    { phone: { contains: query.search, mode: 'insensitive' } },
                ],
            }),
        },
        select: guestSelect,
        orderBy: { firstName: 'asc' },
    });
};

export const getGuestById = async (id: string, hotelId: string | null) => {
    await assertGuestBelongsToHotel(id, hotelId);

    return prisma.guest.findUnique({
        where: { id },
        select: guestSelect,
    });
};

export const updateGuest = async (id: string, hotelId: string | null, data: UpdateGuestInput) => {
    await assertGuestBelongsToHotel(id, hotelId);

    if (data.email) {
        await ensureUniqueEmail(hotelId, data.email, id);
    }

    const updateData: Prisma.GuestUncheckedUpdateInput = {
        ...(data.firstName && { firstName: data.firstName }),
        ...(data.lastName && { lastName: data.lastName }),
        ...(data.email && { email: data.email }),
        ...(data.phone && { phone: data.phone }),
        ...(data.nationality !== undefined && { nationality: data.nationality }),
        ...(data.passportNumber !== undefined && { passportNumber: data.passportNumber }),
    };

    return prisma.guest.update({
        where: { id },
        data: updateData,
        select: guestSelect,
    });
};

export const deleteGuest = async (id: string, hotelId: string | null) => {
    await assertGuestBelongsToHotel(id, hotelId);

    const reservationCount = await prisma.reservation.count({
        where: { guestId: id },
    });

    if (reservationCount > 0) {
        throw new AppError(409, `Cannot delete guest with ${reservationCount} existing reservation(s). Remove or reassign the reservations first.`);
    }

    return prisma.guest.delete({
        where: { id },
    });
};

export const guestService = {
    createGuest,
    getGuests,
    getGuestById,
    updateGuest,
    deleteGuest,
};
