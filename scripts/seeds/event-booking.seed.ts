import { prisma } from '@db';
import { BookingStatus, PaymentStatus } from '../../src/generated/prisma/enums';

export const seedEventBooking = async (hotels: any[]) => {
    console.log('  └─ Seeding Event Bookings...');

    const users = await prisma.user.findMany();

    if (users.length === 0) {
        console.log('  ⚠️  No users found. Skipping event booking seed.');
        return;
    }

    const events = await prisma.event.findMany({
        where: { hotelId: { in: hotels.map((h) => h.id) } },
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
            eventId: events[Math.min(1, events.length - 1)]!.id,
            hotelId: events[Math.min(1, events.length - 1)]!.hotelId,
            seats: 1,
            unitPrice: Number(events[Math.min(1, events.length - 1)]!.ticketPrice ?? 50),
            totalPrice: Number(events[Math.min(1, events.length - 1)]!.ticketPrice ?? 50) * 1,
            paymentStatus: PaymentStatus.PAID,
            bookingStatus: BookingStatus.CONFIRMED,
            paymentRef: 'TXN-EVT-002',
        },
        {
            userId: users[0]!.id,
            eventId: events[Math.min(2, events.length - 1)]!.id,
            hotelId: events[Math.min(2, events.length - 1)]!.hotelId,
            seats: 4,
            unitPrice: Number(events[Math.min(2, events.length - 1)]!.ticketPrice ?? 50),
            totalPrice: Number(events[Math.min(2, events.length - 1)]!.ticketPrice ?? 50) * 4,
            paymentStatus: PaymentStatus.PAID,
            bookingStatus: BookingStatus.CONFIRMED,
            paymentRef: 'TXN-EVT-003',
        },
        {
            userId: users[1]!.id,
            eventId: events[Math.min(2, events.length - 1)]!.id,
            hotelId: events[Math.min(2, events.length - 1)]!.hotelId,
            seats: 2,
            unitPrice: Number(events[Math.min(2, events.length - 1)]!.ticketPrice ?? 50),
            totalPrice: Number(events[Math.min(2, events.length - 1)]!.ticketPrice ?? 50) * 2,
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
