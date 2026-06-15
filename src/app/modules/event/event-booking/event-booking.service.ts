import { prisma } from '@db';
import { Prisma } from '../../../../generated/prisma/client';
import { AppError } from '@utils';
import { BookingStatus, PaymentStatus } from '@/generated/prisma/enums';
import { type CreateEventBookingInput, type EventBookingListQuery, type PaginatedEventBookingResponse, type UpdateEventBookingInput } from './event-booking.interface';

const ensureUserExists = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
    });

    if (!user) {
        throw new AppError(404, 'User not found');
    }
};

const ensureEventExists = async (eventId: string, hotelId: string | null) => {
    if (!hotelId) {
        const event = await prisma.event.findUnique({
            where: { id: eventId },
            select: {
                id: true,
                hotelId: true,
                capacity: true,
                status: true,
                startDate: true,
                title: true,
                ticketPrice: true,
            },
        });
        if (!event) throw new AppError(404, 'Event not found');
        return event;
    }

    const event = await prisma.event.findFirst({
        where: { id: eventId, hotelId },
        select: {
            id: true,
            hotelId: true,
            capacity: true,
            status: true,
            startDate: true,
            title: true,
            ticketPrice: true,
        },
    });

    if (!event) {
        throw new AppError(404, 'Event not found');
    }

    return event;
};

const calculateBookedSeats = async (eventId: string): Promise<number> => {
    const result = await prisma.eventBooking.aggregate({
        where: {
            eventId,
            bookingStatus: { not: BookingStatus.CANCELLED },
        },
        _sum: { seats: true },
    });
    return result._sum.seats ?? 0;
};

const calculateAvailableSeats = async (eventId: string, capacity: number): Promise<number> => {
    const bookedSeats = await calculateBookedSeats(eventId);
    return capacity - bookedSeats;
};

const ensureSufficientSeats = async (eventId: string, requestedSeats: number, hotelId: string | null): Promise<{ event: any; availableSeats: number }> => {
    const event = await ensureEventExists(eventId, hotelId);
    const availableSeats = await calculateAvailableSeats(eventId, event.capacity);

    if (availableSeats < requestedSeats) {
        throw new AppError(400, `Not enough seats available for this event. Available: ${availableSeats}, Requested: ${requestedSeats}`);
    }

    return { event, availableSeats };
};

const assertBookingBelongsToHotel = async (bookingId: string, hotelId: string | null) => {
    if (!hotelId) {
        const booking = await prisma.eventBooking.findUnique({
            where: { id: bookingId },
            select: { id: true },
        });
        if (!booking) throw new AppError(404, 'Booking not found');
        return booking;
    }

    const booking = await prisma.eventBooking.findFirst({
        where: { id: bookingId, hotelId },
        select: { id: true },
    });

    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    return booking;
};

const serializeEventBooking = (booking: any) => {
    return {
        ...booking,
        unitPrice: booking.unitPrice.toString(),
        totalPrice: booking.totalPrice.toString(),
    };
};

export const createEventBooking = async (hotelId: string, data: CreateEventBookingInput) => {
    await ensureUserExists(data.userId);
    const { event } = await ensureSufficientSeats(data.eventId, data.seats, hotelId);

    const unitPrice = event.ticketPrice;
    const totalPrice = unitPrice.toNumber() * data.seats;

    const createData: Prisma.EventBookingUncheckedCreateInput = {
        userId: data.userId,
        eventId: data.eventId,
        hotelId,
        seats: data.seats,
        unitPrice: unitPrice,
        totalPrice: new Prisma.Decimal(totalPrice),
        paymentStatus: PaymentStatus.PENDING,
        bookingStatus: BookingStatus.PENDING,
    };

    const booking = await prisma.eventBooking.create({
        data: createData,
        include: {
            event: {
                select: {
                    id: true,
                    title: true,
                    startDate: true,
                    endDate: true,
                },
            },
        },
    });

    return serializeEventBooking(booking);
};

export const getEventBookings = async (hotelId: string | null, query: EventBookingListQuery): Promise<PaginatedEventBookingResponse> => {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const whereClause: Prisma.EventBookingWhereInput = {
        ...(hotelId && { hotelId }),
        ...(query.eventId && { eventId: query.eventId }),
        ...(query.paymentStatus && { paymentStatus: query.paymentStatus }),
        ...(query.bookingStatus && { bookingStatus: query.bookingStatus }),
    };

    const [bookings, total] = await Promise.all([
        prisma.eventBooking.findMany({
            where: whereClause,
            skip,
            take: limit,
            include: {
                event: {
                    select: {
                        id: true,
                        title: true,
                        startDate: true,
                        endDate: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        }),
        prisma.eventBooking.count({ where: whereClause }),
    ]);

    return {
        data: bookings.map(serializeEventBooking),
        metadata: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getUserEventBookings = async (userId: string, hotelId: string | null, page: number = 1, limit: number = 10): Promise<PaginatedEventBookingResponse> => {
    await ensureUserExists(userId);

    const skip = (page - 1) * limit;

    const whereClause = {
        userId,
        ...(hotelId && { hotelId }),
    };

    const [bookings, total] = await Promise.all([
        prisma.eventBooking.findMany({
            where: whereClause,
            skip,
            take: limit,
            include: {
                event: {
                    select: {
                        id: true,
                        title: true,
                        startDate: true,
                        endDate: true,
                    },
                },
                hotel: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        }),
        prisma.eventBooking.count({ where: whereClause }),
    ]);

    return {
        data: bookings.map(serializeEventBooking),
        metadata: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getEventBookingById = async (bookingId: string, hotelId: string | null) => {
    await assertBookingBelongsToHotel(bookingId, hotelId);

    const booking = await prisma.eventBooking.findUnique({
        where: { id: bookingId },
        include: {
            event: {
                select: {
                    id: true,
                    title: true,
                    startDate: true,
                    endDate: true,
                },
            },
            hotel: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });

    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    return serializeEventBooking(booking);
};

export const cancelEventBooking = async (bookingId: string, hotelId: string | null) => {
    await assertBookingBelongsToHotel(bookingId, hotelId);

    const booking = await prisma.eventBooking.findUnique({
        where: { id: bookingId },
        select: {
            id: true,
            seats: true,
            eventId: true,
            bookingStatus: true,
        },
    });

    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    if (booking.bookingStatus === BookingStatus.CANCELLED) {
        throw new AppError(400, 'Booking is already cancelled');
    }

    const updatedBooking = await prisma.eventBooking.update({
        where: { id: bookingId },
        data: {
            bookingStatus: BookingStatus.CANCELLED,
            paymentStatus: PaymentStatus.REFUNDED,
        },
        include: {
            event: {
                select: {
                    id: true,
                    title: true,
                },
            },
        },
    });

    return serializeEventBooking(updatedBooking);
};

export const confirmEventBooking = async (bookingId: string, hotelId: string | null, paymentRef?: string) => {
    await assertBookingBelongsToHotel(bookingId, hotelId);

    const booking = await prisma.eventBooking.findUnique({
        where: { id: bookingId },
        select: {
            id: true,
            bookingStatus: true,
            paymentStatus: true,
        },
    });

    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    if (booking.bookingStatus === BookingStatus.CONFIRMED) {
        throw new AppError(400, 'Booking is already confirmed');
    }

    const updatedBooking = await prisma.eventBooking.update({
        where: { id: bookingId },
        data: {
            bookingStatus: BookingStatus.CONFIRMED,
            paymentStatus: PaymentStatus.PAID,
            paymentRef: paymentRef ?? undefined,
        },
        include: {
            event: {
                select: {
                    id: true,
                    title: true,
                },
            },
        },
    });

    return serializeEventBooking(updatedBooking);
};

export const updateEventBookingPaymentStatus = async (bookingId: string, hotelId: string | null, data: UpdateEventBookingInput) => {
    await assertBookingBelongsToHotel(bookingId, hotelId);

    const booking = await prisma.eventBooking.findUnique({
        where: { id: bookingId },
    });

    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    const updateData: Prisma.EventBookingUpdateInput = {
        ...(data.paymentStatus && { paymentStatus: data.paymentStatus }),
        ...(data.bookingStatus && { bookingStatus: data.bookingStatus }),
        ...(data.paymentRef !== undefined && { paymentRef: data.paymentRef }),
    };

    const updatedBooking = await prisma.eventBooking.update({
        where: { id: bookingId },
        data: updateData,
        include: {
            event: {
                select: {
                    id: true,
                    title: true,
                },
            },
        },
    });

    return serializeEventBooking(updatedBooking);
};

export const eventBookingService = {
    createEventBooking,
    getEventBookings,
    getUserEventBookings,
    getEventBookingById,
    cancelEventBooking,
    confirmEventBooking,
    updateEventBookingPaymentStatus,
};
