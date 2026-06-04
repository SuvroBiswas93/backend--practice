import { prisma } from '@/lib/prisma';
import { Prisma } from '../../../../generated/prisma/client';
import { AppError } from '@/app/utils/errors/AppError';
import {
    BookingStatusEnum,
    PaymentStatusEnum,
    type CreateEventBookingInput,
    type EventBookingListQuery,
    type PaginatedEventBookingResponse,
    type UpdateEventBookingInput,
} from './event-booking.interface';

const ensureUserExists = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
    });

    if (!user) {
        throw new AppError(404, 'User not found');
    }
};

const ensureEventExists = async (eventId: string) => {
    const event = await prisma.event.findUnique({
        where: { id: eventId },
        select: {
            id: true,
            hotelId: true,
            capacity: true,
            bookedSeats: true,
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

const calculateAvailableSeats = (capacity: number, bookedSeats: number): number => {
    return capacity - bookedSeats;
};

const ensureSufficientSeats = async (eventId: string, requestedSeats: number): Promise<{ event: any; availableSeats: number }> => {
    const event = await ensureEventExists(eventId);
    const availableSeats = calculateAvailableSeats(event.capacity, event.bookedSeats);

    if (availableSeats < requestedSeats) {
        throw new AppError(400, `Not enough seats available for this event. Available: ${availableSeats}, Requested: ${requestedSeats}`);
    }

    return { event, availableSeats };
};

const serializeEventBooking = (booking: any) => {
    return {
        ...booking,
        unitPrice: booking.unitPrice.toString(),
        totalPrice: booking.totalPrice.toString(),
    };
};

export const createEventBooking = async (data: CreateEventBookingInput) => {
    await ensureUserExists(data.userId);
    const { event } = await ensureSufficientSeats(data.eventId, data.seats);

    const unitPrice = event.ticketPrice;
    const totalPrice = unitPrice.toNumber() * data.seats;

    // Atomically increment booked seats only if we have enough capacity
    const updatedEvent = await prisma.event.updateMany({
        where: {
            id: data.eventId,
            bookedSeats: {
                lte: event.capacity - data.seats,
            },
        },
        data: {
            bookedSeats: {
                increment: data.seats,
            },
        },
    });

    if (updatedEvent.count === 0) {
        throw new AppError(400, 'Booking failed: Not enough seats available (race condition)');
    }

    const createData: Prisma.EventBookingUncheckedCreateInput = {
        userId: data.userId,
        eventId: data.eventId,
        hotelId: event.hotelId,
        seats: data.seats,
        unitPrice: unitPrice,
        totalPrice: new Prisma.Decimal(totalPrice),
        paymentStatus: PaymentStatusEnum.PENDING,
        bookingStatus: BookingStatusEnum.PENDING,
    };

    const booking = await prisma.eventBooking.create({
        data: createData,
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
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

export const getEventBookings = async (query: EventBookingListQuery): Promise<PaginatedEventBookingResponse> => {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const whereClause: Prisma.EventBookingWhereInput = {
        ...(query.eventId && { eventId: query.eventId }),
        ...(query.hotelId && { hotelId: query.hotelId }),
        ...(query.paymentStatus && { paymentStatus: query.paymentStatus }),
        ...(query.bookingStatus && { bookingStatus: query.bookingStatus }),
    };

    const [bookings, total] = await Promise.all([
        prisma.eventBooking.findMany({
            where: whereClause,
            skip,
            take: limit,
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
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

export const getUserEventBookings = async (userId: string, page: number = 1, limit: number = 10): Promise<PaginatedEventBookingResponse> => {
    await ensureUserExists(userId);

    const skip = (page - 1) * limit;

    const [bookings, total] = await Promise.all([
        prisma.eventBooking.findMany({
            where: { userId },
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
        prisma.eventBooking.count({ where: { userId } }),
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

export const getEventBookingById = async (bookingId: string) => {
    const booking = await prisma.eventBooking.findUnique({
        where: { id: bookingId },
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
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

export const cancelEventBooking = async (bookingId: string) => {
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

    if (booking.bookingStatus === BookingStatusEnum.CANCELLED) {
        throw new AppError(400, 'Booking is already cancelled');
    }

    // Decrement booked seats atomically
    await prisma.event.update({
        where: { id: booking.eventId },
        data: {
            bookedSeats: {
                decrement: booking.seats,
            },
        },
    });

    const updatedBooking = await prisma.eventBooking.update({
        where: { id: bookingId },
        data: {
            bookingStatus: BookingStatusEnum.CANCELLED,
            paymentStatus: PaymentStatusEnum.REFUNDED,
        },
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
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

export const confirmEventBooking = async (bookingId: string, paymentRef?: string) => {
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

    if (booking.bookingStatus === BookingStatusEnum.CONFIRMED) {
        throw new AppError(400, 'Booking is already confirmed');
    }

    const updatedBooking = await prisma.eventBooking.update({
        where: { id: bookingId },
        data: {
            bookingStatus: BookingStatusEnum.CONFIRMED,
            paymentStatus: PaymentStatusEnum.PAID,
            paymentRef: paymentRef ?? undefined,
        },
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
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

export const updateEventBookingPaymentStatus = async (bookingId: string, data: UpdateEventBookingInput) => {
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
            user: {
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                },
            },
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
