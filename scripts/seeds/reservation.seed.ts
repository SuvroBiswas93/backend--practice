import { prisma } from '@db';
import { faker } from '@faker-js/faker';

export const seedReservations = async (hotels: any[]) => {
    console.log('  └─ Seeding Reservations...');

    if (hotels.length === 0) {
        console.log('  ⚠️  No hotels found. Skipping reservation seed.');
        return;
    }

    const roomsByHotel: Record<string, any[]> = {};
    for (const hotel of hotels) {
        const hotelRooms = await prisma.room.findMany({
            where: { roomType: { hotelId: hotel.id } },
            include: { roomType: true },
        });
        roomsByHotel[hotel.id] = hotelRooms;
    }

    const allRooms = Object.values(roomsByHotel).flat();

    if (allRooms.length === 0) {
        console.log('  ⚠️  No rooms found. Skipping reservation seed.');
        return;
    }

    const guests: any[] = [];
    for (let hi = 0; hi < hotels.length; hi++) {
        const hotel = hotels[hi]!;
        const configs = Array.from({ length: 2 }, () => ({
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            email: faker.internet.email(),
            phone: faker.phone.number(),
            nationality: faker.location.countryCode('alpha-2'),
            passportNumber: faker.string.alphanumeric(9).toUpperCase(),
            hotelId: hotel.id,
        }));
        const created = await Promise.all(configs.map((config) => prisma.guest.create({ data: config })));
        guests.push(...created);
    }

    // Create coupon codes for each hotel
    const allCouponCodes: any[] = [];
    for (let hi = 0; hi < hotels.length; hi++) {
        const hotel = hotels[hi]!;
        const suffix = `_H${hi + 1}`;
        const couponConfigs = [
            { code: `WELCOME10${suffix}`, discountType: 'PERCENTAGE', discountValue: 10, hotelId: hotel.id, isActive: true },
            { code: `SUMMER20${suffix}`, discountType: 'PERCENTAGE', discountValue: 20, hotelId: hotel.id, isActive: true },
        ];
        const codes = await Promise.all(
            couponConfigs.map((config) =>
                prisma.couponCode.upsert({
                    where: { code: config.code },
                    update: { discountValue: config.discountValue },
                    create: config,
                }),
            ),
        );
        allCouponCodes.push(...codes);
    }

    // 6 payments (2 per hotel)
    const paymentConfigs = [
        { amount: 150, currency: 'USD', paymentStatus: 'PAID' as const },
        { amount: 200, currency: 'USD', paymentStatus: 'PENDING' as const },
        { amount: 300, currency: 'EUR', paymentStatus: 'PAID' as const },
        { amount: 250, currency: 'USD', paymentStatus: 'REFUNDED' as const },
        { amount: 180, currency: 'GBP', paymentStatus: 'PAID' as const },
        { amount: 220, currency: 'EUR', paymentStatus: 'PAID' as const },
    ];

    const payments = await Promise.all(paymentConfigs.map((config) => prisma.payment.create({ data: config })));

    // 6 reservations (2 per hotel, using first 2 rooms per hotel)
    const reservationConfigs: Array<{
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
    }> = [];

    for (let hi = 0; hi < hotels.length; hi++) {
        const hotel = hotels[hi]!;
        const hotelRooms = roomsByHotel[hotel.id] ?? [];
        const room1 = hotelRooms[0];
        const room2 = hotelRooms[1];
        const hotelCoupon1 = allCouponCodes[hi * 2];
        const hotelCoupon2 = allCouponCodes[hi * 2 + 1];

        if (!room1 || !room2 || !hotelCoupon1 || !hotelCoupon2) continue;

        const pi = hi * 2;

        reservationConfigs.push(
            {
                roomId: room1.id,
                guestId: guests[0]!.id,
                guestCount: 2,
                discountAmount: 15,
                specialRequests: 'Late check-in requested',
                subtotal: 150,
                couponCodeId: hotelCoupon1.id,
                totalPrice: 135,
                status: 'CONFIRMED',
                paymentId: payments[pi]!.id,
                paymentType: 'CREDIT_CARD',
                childrenCount: 1,
                childrenAge: 8,
                currencyType: 'USD',
                currencyLabel: 'US Dollar',
            },
            {
                roomId: room2.id,
                guestId: guests[1]!.id,
                guestCount: 4,
                discountAmount: 0,
                specialRequests: 'Extra pillows needed',
                subtotal: 200,
                couponCodeId: hotelCoupon1.id,
                totalPrice: 200,
                status: 'PENDING',
                paymentId: payments[pi + 1]!.id,
                paymentType: 'DEBIT_CARD',
                childrenCount: 2,
                childrenAge: 5,
                currencyType: 'USD',
                currencyLabel: 'US Dollar',
            },
        );
    }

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
