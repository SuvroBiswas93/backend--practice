import { prisma } from '@db';
import { faker } from '@faker-js/faker';

export const seedReservations = async () => {
    console.log('  └─ Seeding Reservations...');

    const hotels = await prisma.hotel.findMany({ take: 2 });

    if (hotels.length === 0) {
        console.log('  ⚠️  No hotels found. Skipping reservation seed.');
        return;
    }

    const rooms = await prisma.room.findMany({
        take: 5,
        include: { roomType: true },
    });

    if (rooms.length === 0) {
        console.log('  ⚠️  No rooms found. Skipping reservation seed.');
        return;
    }

    const guestConfigs = Array.from({ length: 3 }, () => ({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        nationality: faker.location.countryCode('alpha-2'),
        passportNumber: faker.string.alphanumeric(9).toUpperCase(),
    }));

    const guests = await Promise.all(guestConfigs.map((config) => prisma.guest.create({ data: config })));

    const couponConfigs = [
        { code: 'WELCOME10', discountType: 'PERCENTAGE', discountValue: 10, hotelId: hotels[0]!.id, isActive: true },
        { code: 'SUMMER20', discountType: 'PERCENTAGE', discountValue: 20, hotelId: hotels[0]!.id, isActive: true },
    ];

    const couponCodes = await Promise.all(
        couponConfigs.map((config) =>
            prisma.couponCode.upsert({
                where: { code: config.code },
                update: { discountValue: config.discountValue },
                create: config,
            }),
        ),
    );

    const paymentConfigs = [
        { amount: 150, currency: 'USD', paymentStatus: 'PAID' as const },
        { amount: 200, currency: 'USD', paymentStatus: 'PENDING' as const },
        { amount: 300, currency: 'EUR', paymentStatus: 'PAID' as const },
        { amount: 250, currency: 'USD', paymentStatus: 'REFUNDED' as const },
        { amount: 180, currency: 'GBP', paymentStatus: 'PAID' as const },
    ];

    const payments = await Promise.all(paymentConfigs.map((config) => prisma.payment.create({ data: config })));

    interface ReservationConfig {
        roomId: string;
        guestId: string;
        guestCount: number;
        discountAmount: number;
        specialRequests: string;
        subtotal: number;
        couponCodeId: string;
        totalPrice: number;
        status: string;
        paymentId: string;
        paymentType: string;
        childrenCount: number;
        childrenAge: number;
        currencyType: string;
        currencyLabel: string;
        cancellationReason?: string;
    }

    const reservationConfigs: ReservationConfig[] = [
        {
            roomId: rooms[0]!.id,
            guestId: guests[0]!.id,
            guestCount: 2,
            discountAmount: 15,
            specialRequests: 'Late check-in requested',
            subtotal: 150,
            couponCodeId: couponCodes[0]!.id,
            totalPrice: 135,
            status: 'CONFIRMED',
            paymentId: payments[0]!.id,
            paymentType: 'CREDIT_CARD',
            childrenCount: 1,
            childrenAge: 8,
            currencyType: 'USD',
            currencyLabel: 'US Dollar',
        },
        {
            roomId: rooms[1]!.id,
            guestId: guests[1]!.id,
            guestCount: 4,
            discountAmount: 0,
            specialRequests: 'Extra pillows needed',
            subtotal: 200,
            couponCodeId: couponCodes[0]!.id,
            totalPrice: 200,
            status: 'PENDING',
            paymentId: payments[1]!.id,
            paymentType: 'DEBIT_CARD',
            childrenCount: 2,
            childrenAge: 5,
            currencyType: 'USD',
            currencyLabel: 'US Dollar',
        },
        {
            roomId: rooms[2]!.id,
            guestId: guests[2]!.id,
            guestCount: 1,
            discountAmount: 60,
            specialRequests: 'Allergies - nuts',
            subtotal: 300,
            couponCodeId: couponCodes[1]!.id,
            totalPrice: 240,
            status: 'CHECKED_IN',
            paymentId: payments[2]!.id,
            paymentType: 'CASH',
            childrenCount: 0,
            childrenAge: 0,
            currencyType: 'EUR',
            currencyLabel: 'Euro',
        },
        {
            roomId: rooms[3]!.id,
            guestId: guests[0]!.id,
            guestCount: 3,
            discountAmount: 0,
            specialRequests: 'Ground floor room preferred',
            subtotal: 250,
            couponCodeId: couponCodes[1]!.id,
            totalPrice: 250,
            status: 'CANCELLED',
            paymentId: payments[3]!.id,
            paymentType: 'CREDIT_CARD',
            childrenCount: 1,
            childrenAge: 8,
            currencyType: 'USD',
            currencyLabel: 'US Dollar',
            cancellationReason: 'Change of plans',
        },
        {
            roomId: rooms[4]!.id,
            guestId: guests[1]!.id,
            guestCount: 2,
            discountAmount: 18,
            specialRequests: 'Early check-out',
            subtotal: 180,
            couponCodeId: couponCodes[0]!.id,
            totalPrice: 162,
            status: 'CHECKED_OUT',
            paymentId: payments[4]!.id,
            paymentType: 'ONLINE',
            childrenCount: 2,
            childrenAge: 10,
            currencyType: 'GBP',
            currencyLabel: 'British Pound',
        },
    ];

    for (const config of reservationConfigs) {
        const existingReservation = await prisma.reservation.findFirst({
            where: { guestId: config.guestId, roomId: config.roomId },
        });

        if (existingReservation) continue;

        const isCancelled = config.status === 'CANCELLED';

        const reservation = await prisma.reservation.create({
            data: {
                roomId: config.roomId,
                guestId: config.guestId,
                guestCount: config.guestCount,
                discountAmount: config.discountAmount,
                specialRequests: config.specialRequests,
                subtotal: config.subtotal,
                couponCodeId: config.couponCodeId,
                totalPrice: config.totalPrice,
                status: config.status,
                paymentId: config.paymentId,
                paymentType: config.paymentType,
                cancelledAt: isCancelled ? new Date() : new Date(0),
                cancellationReason: config.cancellationReason ?? '',
            },
        });

        const children = await prisma.children.create({
            data: {
                reservationId: reservation.id,
                childrenCount: config.childrenCount,
                childrenAge: config.childrenAge,
            },
        });

        const currency = await prisma.currency.create({
            data: {
                reservationId: reservation.id,
                currencyType: config.currencyType,
                currency: config.currencyLabel,
            },
        });

        await prisma.reservation.update({
            where: { id: reservation.id },
            data: {
                childrenId: children.id,
                currencyId: currency.id,
            },
        });

        await prisma.reservationRoom.create({
            data: {
                reservationId: reservation.id,
                roomId: config.roomId,
                pricePerNight: config.subtotal,
                adults: config.guestCount,
                children: config.childrenCount,
            },
        });

        await prisma.payment.update({
            where: { id: config.paymentId },
            data: { reservationId: reservation.id },
        });

        console.log(`  ├─ Created reservation: ${reservation.id} (${config.status})`);
    }

    console.log('  ├─ Reservation seeding completed');
};
