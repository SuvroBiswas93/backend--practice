import { BookingStatus, PaymentStatus } from '../../src/generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';

export const seedEventBooking = async () => {
    console.log('🌱 Seeding Event Bookings...');

    // Get users for bookings
    const users = await prisma.user.findMany({
        take: 3,
    });

    if (users.length === 0) {
        console.log('⚠️  No users found. Skipping event booking seed.');
        return;
    }

    // Get events
    const events = await prisma.event.findMany({
        take: 3,
        include: {
            hotel: true,
        },
    });

    if (events.length === 0) {
        console.log('⚠️  No events found. Skipping event booking seed.');
        return;
    }

    // Create event bookings
    const bookingConfigs = [
        {
            userId: users[0]!.id,
            eventId: events[0]!.id,
            hotelId: events[0]!.hotelId,
            seats: 2,
            unitPrice: events[0]!.ticketPrice,
            totalPrice: events[0]!.ticketPrice.toNumber() * 2,
            paymentStatus: PaymentStatus.PAID,
            bookingStatus: BookingStatus.CONFIRMED,
            paymentRef: 'TXN-EVT-001',
        },
        {
            userId: users[1]!.id,
            eventId: events[0]!.id,
            hotelId: events[0]!.hotelId,
            seats: 3,
            unitPrice: events[0]!.ticketPrice,
            totalPrice: events[0]!.ticketPrice.toNumber() * 3,
            paymentStatus: PaymentStatus.PENDING,
            bookingStatus: BookingStatus.PENDING,
            paymentRef: null,
        },
        {
            userId: users[2]!.id,
            eventId: events[1]!.id,
            hotelId: events[1]!.hotelId,
            seats: 1,
            unitPrice: events[1]!.ticketPrice,
            totalPrice: events[1]!.ticketPrice.toNumber() * 1,
            paymentStatus: PaymentStatus.PAID,
            bookingStatus: BookingStatus.CONFIRMED,
            paymentRef: 'TXN-EVT-002',
        },
        {
            userId: users[0]!.id,
            eventId: events[2]!.id,
            hotelId: events[2]!.hotelId,
            seats: 4,
            unitPrice: events[2]!.ticketPrice,
            totalPrice: events[2]!.ticketPrice.toNumber() * 4,
            paymentStatus: PaymentStatus.PAID,
            bookingStatus: BookingStatus.CONFIRMED,
            paymentRef: 'TXN-EVT-003',
        },
        {
            userId: users[1]!.id,
            eventId: events[2]!.id,
            hotelId: events[2]!.hotelId,
            seats: 2,
            unitPrice: events[2]!.ticketPrice,
            totalPrice: events[2]!.ticketPrice.toNumber() * 2,
            paymentStatus: PaymentStatus.REFUNDED,
            bookingStatus: BookingStatus.CANCELLED,
            paymentRef: null,
        },
    ];

    for (const config of bookingConfigs) {
        // Check if booking already exists
        const existingBooking = await prisma.eventBooking.findFirst({
            where: {
                userId: config.userId,
                eventId: config.eventId,
            },
        });

        if (!existingBooking) {
            const booking = await prisma.eventBooking.create({
                data: config,
            });

            console.log(`✅ Created event booking: ${booking.id}`);
        }
    }

    console.log('✅ Event booking seeding completed!');
};
