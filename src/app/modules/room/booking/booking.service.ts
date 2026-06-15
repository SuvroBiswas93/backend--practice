import { prisma } from '@db';
import { Prisma } from '../../../../generated/prisma/client';
import { AppError } from '@utils';
import { BookingStatus, PaymentStatus } from '@/generated/prisma/enums';
import { type CreateRoomBookingInput, type RoomBookingListQuery, type PaginatedRoomBookingResponse, type UpdateRoomBookingInput } from './booking.interface';

const serializeRoomBooking = (booking: any) => {
    return {
        ...booking,
        subtotal: booking.subtotal?.toString?.() ?? booking.subtotal,
        totalPrice: booking.totalPrice?.toString?.() ?? booking.totalPrice,
    };
};

const assertReservationBelongsToHotel = async (reservationId: string, hotelId: string | null) => {
    if (!hotelId) {
        const reservation = await prisma.reservation.findUnique({
            where: { id: reservationId },
            select: { id: true },
        });
        if (!reservation) throw new AppError(404, 'Booking not found');
        return reservation;
    }

    const reservation = await prisma.reservation.findFirst({
        where: {
            id: reservationId,
            reservationRooms: {
                some: {
                    room: {
                        roomType: { hotelId },
                    },
                },
            },
        },
        select: { id: true },
    });

    if (!reservation) {
        throw new AppError(404, 'Booking not found');
    }

    return reservation;
};

const ensureGuestExists = async (guestId: string) => {
    const guest = await prisma.guest.findUnique({
        where: { id: guestId },
        select: { id: true },
    });

    if (!guest) {
        throw new AppError(404, 'Guest not found');
    }
};

const ensureRoomExists = async (roomId: string, hotelId: string | null) => {
    if (!hotelId) {
        const room = await prisma.room.findUnique({
            where: { id: roomId },
            select: { id: true },
        });
        if (!room) throw new AppError(404, 'Room not found');
        return room;
    }

    const room = await prisma.room.findFirst({
        where: { id: roomId, roomType: { hotelId } },
        select: { id: true },
    });

    if (!room) {
        throw new AppError(404, 'Room not found');
    }

    return room;
};

export const createRoomBooking = async (hotelId: string, data: CreateRoomBookingInput) => {
    await ensureGuestExists(data.guestId);
    await ensureRoomExists(data.roomId, hotelId);

    const reservation = await prisma.reservation.create({
        data: {
            roomId: data.roomId,
            guestId: data.guestId,
            guestCount: data.guestCount,
            specialRequests: data.specialRequests ?? '',
            subtotal: data.subtotal,
            totalPrice: data.totalPrice,
            paymentType: data.paymentType,
            status: 'PENDING',
            discountAmount: 0,
            couponCodeId: '',
            cancellationReason: '',
            paymentId: '',
            cancelledAt: new Date(0),
        },
        include: {
            reservationRooms: {
                include: {
                    room: {
                        select: {
                            id: true,
                            number: true,
                            floor: true,
                            roomType: { select: { id: true, name: true, slug: true } },
                        },
                    },
                },
            },
            guest: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                },
            },
        },
    });

    return serializeRoomBooking(reservation);
};

export const getRoomBookings = async (hotelId: string | null, query: RoomBookingListQuery): Promise<PaginatedRoomBookingResponse> => {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const whereClause: Prisma.ReservationWhereInput = {
        deletedAt: null,
        ...(hotelId && {
            reservationRooms: {
                some: {
                    room: {
                        roomType: { hotelId },
                    },
                },
            },
        }),
        ...(query.roomId && {
            reservationRooms: {
                some: {
                    roomId: query.roomId,
                    ...(hotelId && { room: { roomType: { hotelId } } }),
                },
            },
        }),
        ...(query.paymentStatus && { paymentType: query.paymentStatus }),
        ...(query.bookingStatus && { status: query.bookingStatus }),
    };

    const [bookings, total] = await Promise.all([
        prisma.reservation.findMany({
            where: whereClause,
            skip,
            take: limit,
            include: {
                reservationRooms: {
                    include: {
                        room: {
                            select: {
                                id: true,
                                number: true,
                                floor: true,
                                roomType: { select: { id: true, name: true, slug: true } },
                            },
                        },
                    },
                },
                guest: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        }),
        prisma.reservation.count({ where: whereClause }),
    ]);

    return {
        data: bookings.map(serializeRoomBooking),
        metadata: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getRoomBookingById = async (reservationId: string, hotelId: string | null) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    const booking = await prisma.reservation.findUnique({
        where: { id: reservationId },
        include: {
            reservationRooms: {
                include: {
                    room: {
                        select: {
                            id: true,
                            number: true,
                            floor: true,
                            roomType: { select: { id: true, name: true, slug: true } },
                        },
                    },
                },
            },
            guest: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                },
            },
            payments: {
                select: {
                    id: true,
                    amount: true,
                    status: true,
                },
            },
        },
    });

    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    return serializeRoomBooking(booking);
};

export const cancelRoomBooking = async (reservationId: string, hotelId: string) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    const booking = await prisma.reservation.findUnique({
        where: { id: reservationId },
        select: {
            id: true,
            status: true,
        },
    });

    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    if (booking.status === 'CANCELLED') {
        throw new AppError(400, 'Booking is already cancelled');
    }

    const updatedBooking = await prisma.reservation.update({
        where: { id: reservationId },
        data: {
            status: 'CANCELLED',
            cancelledAt: new Date(),
            deletedAt: new Date(),
        },
        include: {
            reservationRooms: {
                include: {
                    room: {
                        select: {
                            id: true,
                            number: true,
                            floor: true,
                        },
                    },
                },
            },
            guest: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                },
            },
        },
    });

    return serializeRoomBooking(updatedBooking);
};

export const confirmRoomBooking = async (reservationId: string, hotelId: string) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    const booking = await prisma.reservation.findUnique({
        where: { id: reservationId },
        select: {
            id: true,
            status: true,
        },
    });

    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    if (booking.status === 'CONFIRMED') {
        throw new AppError(400, 'Booking is already confirmed');
    }

    const updatedBooking = await prisma.reservation.update({
        where: { id: reservationId },
        data: {
            status: 'CONFIRMED',
        },
        include: {
            reservationRooms: {
                include: {
                    room: {
                        select: {
                            id: true,
                            number: true,
                            floor: true,
                        },
                    },
                },
            },
            guest: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                },
            },
        },
    });

    return serializeRoomBooking(updatedBooking);
};

export const updateRoomBookingPaymentStatus = async (reservationId: string, hotelId: string, data: UpdateRoomBookingInput) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    const booking = await prisma.reservation.findUnique({
        where: { id: reservationId },
    });

    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    const updateData: Prisma.ReservationUpdateInput = {
        ...(data.bookingStatus && { status: data.bookingStatus }),
    };

    const updatedBooking = await prisma.reservation.update({
        where: { id: reservationId },
        data: updateData,
        include: {
            reservationRooms: {
                include: {
                    room: {
                        select: {
                            id: true,
                            number: true,
                            floor: true,
                        },
                    },
                },
            },
            guest: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                },
            },
        },
    });

    return serializeRoomBooking(updatedBooking);
};

export const roomBookingService = {
    createRoomBooking,
    getRoomBookings,
    getRoomBookingById,
    cancelRoomBooking,
    confirmRoomBooking,
    updateRoomBookingPaymentStatus,
};
