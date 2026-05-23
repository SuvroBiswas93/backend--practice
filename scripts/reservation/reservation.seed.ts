import { faker } from '@faker-js/faker';
import {
    PaymentStatus,
    PaymentType,
    ReservationStatus,
} from '../../src/generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';
import { DEMO_HOTEL_SLUG, DEMO_ROOM_SLUGS } from '../lib/demo-rooms';

const addDays = (date: Date, days: number) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate;
};

const utcDay = (date: Date) => {
    const d = new Date(date);
    d.setUTCHours(0, 0, 0, 0);
    return d;
};

const HOTEL_SERVICES = [
    {
        name: 'Airport Transfer',
        category: 'TRANSPORT',
        price: 2500,
        description: 'Private sedan pickup from Dhaka airport',
    },
    {
        name: 'Spa Massage (60 min)',
        category: 'SPA',
        price: 4500,
        description: 'Swedish or aromatherapy massage',
    },
    {
        name: 'Late Check-out',
        category: 'WELLNESS',
        price: 1500,
        description: 'Extend check-out until 4:00 PM',
    },
] as const;

const DEMO_GUESTS = [
    {
        email: 'rahim.karim@demo.guest',
        firstName: 'Rahim',
        lastName: 'Karim',
        phone: '+8801711000001',
        nationality: 'Bangladesh',
    },
    {
        email: 'sarah.chen@demo.guest',
        firstName: 'Sarah',
        lastName: 'Chen',
        phone: '+8801711000002',
        nationality: 'Singapore',
    },
    {
        email: 'james.wilson@demo.guest',
        firstName: 'James',
        lastName: 'Wilson',
        phone: '+8801711000003',
        nationality: 'United Kingdom',
    },
    {
        email: 'fatima.ahmed@demo.guest',
        firstName: 'Fatima',
        lastName: 'Ahmed',
        phone: '+8801711000004',
        nationality: 'Bangladesh',
    },
] as const;

type DemoReservationSeed = {
    bookingReference: string;
    guestEmail: string;
    roomSlug: string;
    ratePlanName: string;
    checkInOffset: number;
    nights: number;
    adults: number;
    children: number;
    quantity: number;
    reservationStatus: ReservationStatus;
    paymentStatus: PaymentStatus;
    source: string;
    serviceNames?: string[];
    notes?: string;
};

const main = async () => {
    const now = new Date();

    console.log('🌱 Seeding reservation data (guests, rate plans, bookings)...');

    const hotel = await prisma.hotel.findUnique({
        where: { slug: DEMO_HOTEL_SLUG },
        select: { id: true, slug: true, ownerId: true },
    });

    if (!hotel) {
        throw new Error(
            `Hotel "${DEMO_HOTEL_SLUG}" not found. Run "pnpm seed" first to create the demo hotel.`,
        );
    }

    const rooms = await prisma.room.findMany({
        where: { hotelId: hotel.id, slug: { in: [...DEMO_ROOM_SLUGS] } },
        include: { ratePlans: { where: { isActive: true } } },
    });

    if (rooms.length < DEMO_ROOM_SLUGS.length) {
        const missing = DEMO_ROOM_SLUGS.filter((slug) => !rooms.some((r) => r.slug === slug));
        throw new Error(
            `Missing demo rooms: ${missing.join(', ')}. Run "pnpm tsx scripts/availability/availability.seed.ts" first.`,
        );
    }

    const roomBySlug = Object.fromEntries(rooms.map((r) => [r.slug, r]));

    const ratePlanByRoomAndName = new Map<string, { id: string; priceFactor: number }>();
    for (const room of rooms) {
        if (room.ratePlans.length === 0) {
            throw new Error(
                `Room "${room.slug}" has no rate plans. Re-run the availability seed to create them.`,
            );
        }
        for (const plan of room.ratePlans) {
            ratePlanByRoomAndName.set(`${room.slug}|${plan.name}`, {
                id: plan.id,
                priceFactor: Number(plan.priceFactor),
            });
        }
    }

    const serviceByName = new Map<string, { id: string; price: number }>();
    for (const svc of HOTEL_SERVICES) {
        const existing = await prisma.hotelService.findFirst({
            where: { hotelId: hotel.id, name: svc.name },
        });
        const record =
            existing ??
            (await prisma.hotelService.create({
                data: {
                    hotelId: hotel.id,
                    name: svc.name,
                    category: svc.category,
                    price: svc.price,
                    description: svc.description,
                    isActive: true,
                },
            }));
        serviceByName.set(svc.name, { id: record.id, price: Number(record.price) });
    }

    const guests = await Promise.all(
        DEMO_GUESTS.map((g) =>
            prisma.guest.upsert({
                where: { hotelId_email: { hotelId: hotel.id, email: g.email } },
                update: {
                    firstName: g.firstName,
                    lastName: g.lastName,
                    phone: g.phone,
                    nationality: g.nationality,
                },
                create: {
                    hotelId: hotel.id,
                    firstName: g.firstName,
                    lastName: g.lastName,
                    email: g.email,
                    phone: g.phone,
                    nationality: g.nationality,
                },
            }),
        ),
    );

    const guestByEmail = Object.fromEntries(guests.map((g) => [g.email, g]));

    const calcRoomPrice = (baseNight: number, priceFactor: number, nights: number, qty: number) =>
        baseNight * priceFactor * nights * qty;

    const demoReservations: DemoReservationSeed[] = [
        {
            bookingReference: 'BK-2026-DEMO01',
            guestEmail: 'rahim.karim@demo.guest',
            roomSlug: 'deluxe-king',
            ratePlanName: 'Bed & Breakfast',
            checkInOffset: 20,
            nights: 3,
            adults: 2,
            children: 0,
            quantity: 1,
            reservationStatus: ReservationStatus.CONFIRMED,
            paymentStatus: PaymentStatus.PAID,
            source: 'WEBSITE',
            notes: 'Anniversary stay — late check-in requested',
        },
        {
            bookingReference: 'BK-2026-DEMO02',
            guestEmail: 'sarah.chen@demo.guest',
            roomSlug: 'family-suite',
            ratePlanName: 'Room Only',
            checkInOffset: 25,
            nights: 4,
            adults: 2,
            children: 2,
            quantity: 1,
            reservationStatus: ReservationStatus.PENDING,
            paymentStatus: PaymentStatus.PENDING,
            source: 'OTA',
        },
        {
            bookingReference: 'BK-2026-DEMO03',
            guestEmail: 'james.wilson@demo.guest',
            roomSlug: 'executive-room',
            ratePlanName: 'Half Board',
            checkInOffset: -1,
            nights: 3,
            adults: 1,
            children: 0,
            quantity: 1,
            reservationStatus: ReservationStatus.CHECKED_IN,
            paymentStatus: PaymentStatus.PAID,
            source: 'PHONE',
            serviceNames: ['Spa Massage (60 min)'],
        },
        {
            bookingReference: 'BK-2026-DEMO04',
            guestEmail: 'fatima.ahmed@demo.guest',
            roomSlug: 'standard-twin',
            ratePlanName: 'Room Only',
            checkInOffset: -10,
            nights: 2,
            adults: 2,
            children: 0,
            quantity: 1,
            reservationStatus: ReservationStatus.CHECKED_OUT,
            paymentStatus: PaymentStatus.PAID,
            source: 'WALK_IN',
            serviceNames: ['Late Check-out'],
        },
        {
            bookingReference: 'BK-2026-DEMO05',
            guestEmail: 'rahim.karim@demo.guest',
            roomSlug: 'penthouse',
            ratePlanName: 'Room Only',
            checkInOffset: 12,
            nights: 2,
            adults: 2,
            children: 0,
            quantity: 1,
            reservationStatus: ReservationStatus.CANCELLED,
            paymentStatus: PaymentStatus.REFUNDED,
            source: 'WEBSITE',
            notes: '[System] Cancelled: Guest changed travel plans',
        },
        {
            bookingReference: 'BK-2026-DEMO06',
            guestEmail: 'sarah.chen@demo.guest',
            roomSlug: 'deluxe-king',
            ratePlanName: 'Room Only',
            checkInOffset: 8,
            nights: 2,
            adults: 2,
            children: 1,
            quantity: 1,
            reservationStatus: ReservationStatus.CONFIRMED,
            paymentStatus: PaymentStatus.PAID,
            source: 'CORPORATE',
            serviceNames: ['Airport Transfer'],
            notes: 'Corporate rate — invoice to Acme Ltd',
        },
    ];

    let reservationCount = 0;

    for (const seed of demoReservations) {
        const guest = guestByEmail[seed.guestEmail];
        const room = roomBySlug[seed.roomSlug];
        const ratePlan = ratePlanByRoomAndName.get(`${seed.roomSlug}|${seed.ratePlanName}`);

        if (!guest || !room || !ratePlan) {
            throw new Error(`Missing seed dependency for ${seed.bookingReference}`);
        }

        const checkIn = utcDay(addDays(now, seed.checkInOffset));
        const checkOut = utcDay(addDays(checkIn, seed.nights));
        const roomLineTotal = calcRoomPrice(
            Number(room.pricePerNight),
            ratePlan.priceFactor,
            seed.nights,
            seed.quantity,
        );

        let servicesTotal = 0;
        const serviceRows: {
            serviceId: string;
            serviceName: string;
            quantity: number;
            unitPrice: number;
            totalPrice: number;
        }[] = [];

        for (const serviceName of seed.serviceNames ?? []) {
            const svc = serviceByName.get(serviceName);
            if (!svc) continue;
            const totalPrice = svc.price;
            servicesTotal += totalPrice;
            serviceRows.push({
                serviceId: svc.id,
                serviceName,
                quantity: 1,
                unitPrice: svc.price,
                totalPrice,
            });
        }

        const totalAmount = roomLineTotal + servicesTotal;

        const reservation = await prisma.reservation.upsert({
            where: { bookingReference: seed.bookingReference },
            update: {
                checkIn,
                checkOut,
                totalNights: seed.nights,
                totalAmount,
                reservationStatus: seed.reservationStatus,
                paymentStatus: seed.paymentStatus,
                source: seed.source,
                notes: seed.notes ?? null,
                updatedBy: hotel.ownerId,
            },
            create: {
                hotelId: hotel.id,
                guestId: guest.id,
                bookingReference: seed.bookingReference,
                checkIn,
                checkOut,
                totalNights: seed.nights,
                totalAmount,
                reservationStatus: seed.reservationStatus,
                paymentStatus: seed.paymentStatus,
                source: seed.source,
                notes: seed.notes ?? null,
                createdBy: hotel.ownerId,
            },
        });

        await prisma.reservationRoom.deleteMany({ where: { reservationId: reservation.id } });
        await prisma.reservationRoom.create({
            data: {
                reservationId: reservation.id,
                roomTypeId: room.id,
                ratePlanId: ratePlan.id,
                adults: seed.adults,
                children: seed.children,
                quantity: seed.quantity,
                roomPrice: roomLineTotal / seed.quantity,
                assignedRoomIds:
                    seed.reservationStatus === ReservationStatus.CHECKED_IN ||
                    seed.reservationStatus === ReservationStatus.CHECKED_OUT
                        ? [room.id]
                        : [],
            },
        });

        await prisma.reservationService.deleteMany({ where: { reservationId: reservation.id } });
        if (serviceRows.length > 0) {
            await prisma.reservationService.createMany({
                data: serviceRows.map((s) => ({
                    reservationId: reservation.id,
                    ...s,
                })),
            });
        }

        await prisma.payment.deleteMany({ where: { reservationId: reservation.id } });
        if (seed.paymentStatus !== PaymentStatus.PENDING) {
            await prisma.payment.create({
                data: {
                    reservationId: reservation.id,
                    amount: totalAmount,
                    currency: 'BDT',
                    method: seed.source === 'WALK_IN' ? 'CASH' : 'BKASH',
                    type: PaymentType.CHARGE,
                    transactionId: `TXN-${seed.bookingReference}`,
                    paymentStatus: seed.paymentStatus,
                    gatewayResponse: { demo: true, seededAt: now.toISOString() },
                },
            });
        } else {
            await prisma.payment.create({
                data: {
                    reservationId: reservation.id,
                    amount: totalAmount,
                    currency: 'BDT',
                    type: PaymentType.CHARGE,
                    paymentStatus: PaymentStatus.PENDING,
                },
            });
        }

        reservationCount += 1;
    }

    // Extra walk-in guest with faker data
    const walkInGuest = await prisma.guest.upsert({
        where: {
            hotelId_email: {
                hotelId: hotel.id,
                email: 'walkin.today@demo.guest',
            },
        },
        update: {},
        create: {
            hotelId: hotel.id,
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            email: 'walkin.today@demo.guest',
            phone: '+88017' + faker.string.numeric(8),
            nationality: 'Bangladesh',
        },
    });

    const walkInRoom = roomBySlug['standard-twin']!;
    const walkInPlan = ratePlanByRoomAndName.get('standard-twin|Room Only')!;
    const walkInCheckIn = utcDay(now);
    const walkInCheckOut = utcDay(addDays(walkInCheckIn, 1));
    const walkInNights = 1;
    const walkInTotal = Number(walkInRoom.pricePerNight) * walkInPlan.priceFactor * walkInNights;

    const walkInReservation = await prisma.reservation.upsert({
        where: { bookingReference: 'BK-2026-WALKIN' },
        update: {
            checkIn: walkInCheckIn,
            checkOut: walkInCheckOut,
            totalNights: walkInNights,
            totalAmount: walkInTotal,
            reservationStatus: ReservationStatus.CONFIRMED,
            paymentStatus: PaymentStatus.PAID,
        },
        create: {
            hotelId: hotel.id,
            guestId: walkInGuest.id,
            bookingReference: 'BK-2026-WALKIN',
            checkIn: walkInCheckIn,
            checkOut: walkInCheckOut,
            totalNights: walkInNights,
            totalAmount: walkInTotal,
            reservationStatus: ReservationStatus.CONFIRMED,
            paymentStatus: PaymentStatus.PAID,
            source: 'WALK_IN',
            createdBy: hotel.ownerId,
        },
    });

    await prisma.reservationRoom.deleteMany({ where: { reservationId: walkInReservation.id } });
    await prisma.reservationRoom.create({
        data: {
            reservationId: walkInReservation.id,
            roomTypeId: walkInRoom.id,
            ratePlanId: walkInPlan.id,
            adults: 1,
            children: 0,
            quantity: 1,
            roomPrice: walkInTotal,
            assignedRoomIds: [walkInRoom.id],
        },
    });

    await prisma.payment.deleteMany({ where: { reservationId: walkInReservation.id } });
    await prisma.payment.create({
        data: {
            reservationId: walkInReservation.id,
            amount: walkInTotal,
            currency: 'BDT',
            method: 'CASH',
            type: PaymentType.CHARGE,
            transactionId: 'TXN-BK-2026-WALKIN',
            paymentStatus: PaymentStatus.PAID,
        },
    });

    reservationCount += 1;

    console.log('✅ Reservation seed completed!');
    console.table({
        hotel: hotel.slug,
        rooms: rooms.length,
        ratePlans: ratePlanByRoomAndName.size,
        hotelServices: serviceByName.size,
        guests: guests.length + 1,
        reservations: reservationCount,
    });
};

main()
    .catch((error) => {
        console.error('Reservation seed failed:', error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
