import { faker } from '@faker-js/faker';
import { prisma } from '../../src/lib/prisma';

export const seedReservations = async () => {
    console.log('🌱 Seeding Reservations...');

    // Get hotels
    const hotels = await prisma.hotel.findMany({
        take: 2,
    });

    if (hotels.length === 0) {
        console.log('⚠️  No hotels found. Skipping reservation seed.');
        return;
    }

    // Get rooms
    const rooms = await prisma.room.findMany({
        take: 5,
        include: {
            roomType: true,
        },
    });

    if (rooms.length === 0) {
        console.log('⚠️  No rooms found. Skipping reservation seed.');
        return;
    }

    // Create guests
    const guestConfigs = [
        {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            email: faker.internet.email(),
            phone: faker.phone.number(),
            nationality: faker.location.countryCode('alpha-2'),
            passportNumber: faker.string.alphanumeric(9).toUpperCase(),
        },
        {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            email: faker.internet.email(),
            phone: faker.phone.number(),
            nationality: faker.location.countryCode('alpha-2'),
            passportNumber: faker.string.alphanumeric(9).toUpperCase(),
        },
        {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            email: faker.internet.email(),
            phone: faker.phone.number(),
            nationality: faker.location.countryCode('alpha-2'),
            passportNumber: faker.string.alphanumeric(9).toUpperCase(),
        },
    ];

    const guests = await Promise.all(
        guestConfigs.map((config) => prisma.guest.create({ data: config })),
    );

    // Create coupon codes
    const couponConfigs = [
        {
            code: 'WELCOME10',
            discountType: 'PERCENTAGE',
            discountValue: 10,
            hotelId: hotels[0]!.id,
            isActive: true,
        },
        {
            code: 'SUMMER20',
            discountType: 'PERCENTAGE',
            discountValue: 20,
            hotelId: hotels[0]!.id,
            isActive: true,
        },
    ];

    const couponCodes = await Promise.all(
        couponConfigs.map((config) =>
            prisma.couponCode.upsert({
                where: { code: config.code },
                update: {},
                create: config,
            }),
        ),
    );

    // Create payments (without reservationId for now — will update after reservation is created)
    const paymentConfigs = [
        { amount: 150, currency: 'USD', status: 'PAID' },
        { amount: 200, currency: 'USD', status: 'PENDING' },
        { amount: 300, currency: 'EUR', status: 'PAID' },
        { amount: 250, currency: 'USD', status: 'REFUNDED' },
        { amount: 180, currency: 'GBP', status: 'PAID' },
    ];

    const payments = await Promise.all(
        paymentConfigs.map((config) =>
            prisma.payment.create({
                data: config,
            }),
        ),
    );

    // Reservation configs
    const reservationConfigs = [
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
            cancelledAt: new Date('2024-01-01'),
            cancellationReason: '',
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
            cancelledAt: new Date('2024-01-01'),
            cancellationReason: '',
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
            cancelledAt: new Date('2024-01-01'),
            cancellationReason: '',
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
            cancelledAt: new Date(),
            cancelledByUserId: null,
            cancellationReason: 'Change of plans',
            childrenCount: 1,
            childrenAge: 8,
            currencyType: 'USD',
            currencyLabel: 'US Dollar',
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
            cancelledAt: new Date('2024-01-01'),
            cancellationReason: '',
            childrenCount: 2,
            childrenAge: 10,
            currencyType: 'GBP',
            currencyLabel: 'British Pound',
        },
    ];

    for (const config of reservationConfigs) {
        // Check if reservation already exists for this guest and room
        const existingReservation = await prisma.reservation.findFirst({
            where: {
                guestId: config.guestId,
                roomId: config.roomId,
            },
        });

        if (!existingReservation) {
            // Step 1: Create reservation with placeholder childrenId/currencyId (plain strings, not FKs)
            const reservation = await prisma.reservation.create({
                data: {
                    roomId: config.roomId,
                    guestId: config.guestId,
                    childrenId: 'pending',   // plain string, not a FK — will update after
                    currencyId: 'pending',   // plain string, not a FK — will update after
                    guestCount: config.guestCount,
                    discountAmount: config.discountAmount,
                    specialRequests: config.specialRequests,
                    subtotal: config.subtotal,
                    couponCodeId: config.couponCodeId,
                    totalPrice: config.totalPrice,
                    status: config.status,
                    paymentId: config.paymentId,
                    paymentType: config.paymentType,
                    cancelledAt: config.status === 'CANCELLED' ? config.cancelledAt : new Date('2024-01-01'),
                    cancellationReason: config.status === 'CANCELLED' ? config.cancellationReason : '',
                    cancelledByUserId: config.status === 'CANCELLED' ? (config.cancelledByUserId ?? null) : undefined,
                },
            });

            // Step 2: Create children with actual reservationId (FK satisfied)
            const children = await prisma.children.create({
                data: {
                    reservationId: reservation.id,
                    childrenCount: config.childrenCount,
                    childrenAge: config.childrenAge,
                },
            });

            // Step 3: Create currency with actual reservationId (FK satisfied)
            const currency = await prisma.currency.create({
                data: {
                    reservationId: reservation.id,
                    currencyType: config.currencyType,
                    currency: config.currencyLabel,
                },
            });

            // Step 4: Update reservation with actual childrenId and currencyId
            await prisma.reservation.update({
                where: { id: reservation.id },
                data: {
                    childrenId: children.id,
                    currencyId: currency.id,
                },
            });

            // Step 5: Create reservation room
            await prisma.reservationRoom.create({
                data: {
                    reservationId: reservation.id,
                    roomId: config.roomId,
                    pricePerNight: config.subtotal,
                    adults: config.guestCount,
                    children: config.childrenCount,
                },
            });

            // Step 6: Update payment with reservationId
            await prisma.payment.update({
                where: { id: config.paymentId },
                data: { reservationId: reservation.id },
            });

            console.log(`✅ Created reservation: ${reservation.id} with status: ${config.status}`);
        }
    }

    console.log('✅ Reservation seeding completed!');
};
