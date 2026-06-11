import { prisma } from '@db';
import { BookingStatus, PaymentStatus } from '../../src/generated/prisma/enums';

export const seedEventBooking = async () => {
    console.log('  └─ Seeding Event Bookings...');

    const users = await prisma.user.findMany({
        take: 3,
    });

    if (users.length === 0) {
        console.log('  ⚠️  No users found. Skipping event booking seed.');
        return;
    }

    const events = await prisma.event.findMany({
        take: 3,
    });

    if (events.length === 0) {
        console.log('  ⚠️  No events found. Skipping event booking seed.');
        return;
    }

    const bookingConfigs = [
        {
            userId: users[0]!.id,
            eventId: events[0]!.id,
            hotelId: events[0]!.hotelId,
            seats: 2,
            unitPrice: Number(events[0]!.ticketPrice ?? 50),
            totalPrice: Number(events[0]!.ticketPrice ?? 50) * 2,
            paymentStatus: PaymentStatus.PAID,
            bookingStatus: BookingStatus.CONFIRMED,
            paymentRef: 'TXN-EVT-001',
        },
        {
            userId: users[1]!.id,
            eventId: events[0]!.id,
            hotelId: events[0]!.hotelId,
            seats: 3,
            unitPrice: Number(events[0]!.ticketPrice ?? 50),
            totalPrice: Number(events[0]!.ticketPrice ?? 50) * 3,
            paymentStatus: PaymentStatus.PENDING,
            bookingStatus: BookingStatus.PENDING,
            paymentRef: null,
        },
        {
            userId: users[2]!.id,
            eventId: events[1]!.id,
            hotelId: events[1]!.hotelId,
            seats: 1,
            unitPrice: Number(events[1]!.ticketPrice ?? 50),
            totalPrice: Number(events[1]!.ticketPrice ?? 50) * 1,
            paymentStatus: PaymentStatus.PAID,
            bookingStatus: BookingStatus.CONFIRMED,
            paymentRef: 'TXN-EVT-002',
        },
        {
            userId: users[0]!.id,
            eventId: events[2]!.id,
            hotelId: events[2]!.hotelId,
            seats: 4,
            unitPrice: Number(events[2]!.ticketPrice ?? 50),
            totalPrice: Number(events[2]!.ticketPrice ?? 50) * 4,
            paymentStatus: PaymentStatus.PAID,
            bookingStatus: BookingStatus.CONFIRMED,
            paymentRef: 'TXN-EVT-003',
        },
        {
            userId: users[1]!.id,
            eventId: events[2]!.id,
            hotelId: events[2]!.hotelId,
            seats: 2,
            unitPrice: Number(events[2]!.ticketPrice ?? 50),
            totalPrice: Number(events[2]!.ticketPrice ?? 50) * 2,
            paymentStatus: PaymentStatus.REFUNDED,
            bookingStatus: BookingStatus.CANCELLED,
            paymentRef: null,
        },
    ];

    for (const config of bookingConfigs) {
        const existingBooking = await prisma.eventBooking.findFirst({
            where: {
                userId: config.userId,
                eventId: config.eventId,
            },
        });

        if (!existingBooking) {
            await prisma.eventBooking.create({ data: config });
            console.log(`  ├─ Created event booking for user ${config.userId}`);
        }
    }

    console.log('  ├─ Event booking seeding completed');
};
