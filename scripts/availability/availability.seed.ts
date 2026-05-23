import { prisma } from '../../src/lib/prisma';
import { DEMO_HOTEL_SLUG, DEMO_ROOMS } from '../lib/demo-rooms';
import { buildRoomUpsertData, seedRoomPhotos, seedRoomRatePlans } from '../lib/seed-helpers';

const addDays = (date: Date, days: number) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate;
};

/** Midnight UTC — matches availability service date keys */
const utcDay = (date: Date) => {
    const d = new Date(date);
    d.setUTCHours(0, 0, 0, 0);
    return d;
};

const main = async () => {
    const now = new Date();

    console.log('🌱 Seeding availability data (rooms, photos, rate plans, calendar blocks)...');

    const hotel = await prisma.hotel.findUnique({
        where: { slug: DEMO_HOTEL_SLUG },
        select: { id: true, slug: true },
    });

    if (!hotel) {
        throw new Error(
            `Hotel "${DEMO_HOTEL_SLUG}" not found. Run "pnpm seed" first to create the demo hotel.`,
        );
    }

    let totalPhotos = 0;
    let totalRatePlans = 0;

    const rooms = await Promise.all(
        DEMO_ROOMS.map(async (room) => {
            const roomData = buildRoomUpsertData(hotel.id, room);
            const record = await prisma.room.upsert({
                where: { hotelId_slug: { hotelId: hotel.id, slug: room.slug } },
                update: roomData,
                create: roomData,
            });

            totalPhotos += await seedRoomPhotos(prisma, record.id, room.photos);
            totalRatePlans += await seedRoomRatePlans(prisma, record.id);

            return record;
        }),
    );

    const roomBySlug = Object.fromEntries(rooms.map((r) => [r.slug, r]));

    const deluxeKing = roomBySlug['deluxe-king']!;
    const familySuite = roomBySlug['family-suite']!;
    const penthouse = roomBySlug['penthouse']!;
    const executiveRoom = roomBySlug['executive-room']!;

    // Maintenance stop-sell: deluxe king, next 3 nights
    const maintenanceDates = [0, 1, 2].map((offset) => utcDay(addDays(now, offset + 2)));
    await Promise.all(
        maintenanceDates.map((date) =>
            prisma.availability.upsert({
                where: { roomId_date: { roomId: deluxeKing.id, date } },
                create: {
                    roomId: deluxeKing.id,
                    date,
                    isBlocked: true,
                    blockedBy: 'admin',
                    reason: 'Scheduled maintenance — HVAC upgrade',
                },
                update: {
                    isBlocked: true,
                    blockedBy: 'admin',
                    reason: 'Scheduled maintenance — HVAC upgrade',
                },
            }),
        ),
    );

    // Weekend peak pricing on family suite (next 2 Saturdays)
    const weekendOffsets = [5, 12].map((d) => {
        const day = addDays(now, d);
        const sat = day.getUTCDay() === 6 ? day : addDays(day, (6 - day.getUTCDay() + 7) % 7);
        return utcDay(sat);
    });
    await Promise.all(
        weekendOffsets.map((date) =>
            prisma.availability.upsert({
                where: { roomId_date: { roomId: familySuite.id, date } },
                create: {
                    roomId: familySuite.id,
                    date,
                    isBlocked: false,
                    priceOverride: 10800,
                    reason: 'Weekend peak rate',
                },
                update: {
                    isBlocked: false,
                    priceOverride: 10800,
                    reason: 'Weekend peak rate',
                },
            }),
        ),
    );

    // Penthouse blocked for private event (7–10 days out)
    const eventBlockDates = [7, 8, 9].map((offset) => utcDay(addDays(now, offset)));
    await Promise.all(
        eventBlockDates.map((date) =>
            prisma.availability.upsert({
                where: { roomId_date: { roomId: penthouse.id, date } },
                create: {
                    roomId: penthouse.id,
                    date,
                    isBlocked: true,
                    blockedBy: 'admin',
                    reason: 'Reserved for rooftop gala — stop sell',
                },
                update: {
                    isBlocked: true,
                    blockedBy: 'admin',
                    reason: 'Reserved for rooftop gala — stop sell',
                },
            }),
        ),
    );

    // Executive room: open dates with a mid-week promo override
    const promoDate = utcDay(addDays(now, 14));
    await prisma.availability.upsert({
        where: { roomId_date: { roomId: executiveRoom.id, date: promoDate } },
        create: {
            roomId: executiveRoom.id,
            date: promoDate,
            isBlocked: false,
            priceOverride: 5999,
            reason: 'Mid-week promotion',
        },
        update: {
            isBlocked: false,
            priceOverride: 5999,
            reason: 'Mid-week promotion',
        },
    });

    // Demo coupon — limited to deluxe king & family suite for realistic targeting
    await prisma.couponCode.upsert({
        where: { hotelId_code: { hotelId: hotel.id, code: 'STAY10' } },
        update: {
            description: '10% off room subtotal for demo bookings',
            discountType: 'PERCENT',
            discountValue: 10,
            isActive: true,
            minNights: 2,
            applicableRoomIds: [deluxeKing.id, familySuite.id],
        },
        create: {
            hotelId: hotel.id,
            code: 'STAY10',
            description: '10% off room subtotal for demo bookings',
            discountType: 'PERCENT',
            discountValue: 10,
            isActive: true,
            minNights: 2,
            applicableRoomIds: [deluxeKing.id, familySuite.id],
        },
    });

    const blockedCount = maintenanceDates.length + eventBlockDates.length;
    const priceOverrideCount = weekendOffsets.length + 1;

    console.log('✅ Availability seed completed!');
    console.table({
        hotel: hotel.slug,
        rooms: rooms.length,
        photos: totalPhotos,
        ratePlans: totalRatePlans,
        blockedDates: blockedCount,
        priceOverrides: priceOverrideCount,
        promoCode: 'STAY10',
    });
};

main()
    .catch((error) => {
        console.error('Availability seed failed:', error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
