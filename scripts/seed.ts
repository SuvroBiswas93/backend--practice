import { prisma } from '../src/lib/prisma';
import {
    EventHallAvailabilityStatus,
    EventStatus,
    EventType,
    PlanTier,
    UserRole,
    UserStatus,
} from '../src/generated/prisma/enums';

const addDays = (date: Date, days: number) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate;
};

const addHours = (date: Date, hours: number) => {
    const nextDate = new Date(date);
    nextDate.setHours(nextDate.getHours() + hours);
    return nextDate;
};

const main = async () => {
    const now = new Date();

    console.log('Seeding event and event hall dependent data...');

    /**
     * Dependency 1: User
     * Hotel needs an ownerId, and Event can use createdBy.
     */
    const owner = await prisma.user.upsert({
        where: { email: 'event.owner@hotelbuilder.test' },
        update: {
            firstName: 'Event',
            lastName: 'Owner',
            role: UserRole.OWNER,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
            provider: 'email',
        },
        create: {
            email: 'event.owner@hotelbuilder.test',
            firstName: 'Event',
            lastName: 'Owner',
            role: UserRole.OWNER,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
            provider: 'email',
        },
    });

    /**
     * Dependency 2: Hotel
     * EventHall and Event both need hotelId.
     */
    const hotel = await prisma.hotel.upsert({
        where: { slug: 'grand-palace-demo-hotel' },
        update: {
            name: 'Grand Palace Demo Hotel',
            description: 'Seed hotel used for event hall and event module data.',
            address: '123 Lake View Road',
            city: 'Dhaka',
            country: 'Bangladesh',
            postalCode: '1212',
            phone: '+8801700000000',
            email: 'hello@grandpalace.test',
            website: 'https://grandpalace.test',
            published: true,
            publishedAt: now,
            planTier: PlanTier.PRO,
            ownerId: owner.id,
        },
        create: {
            slug: 'grand-palace-demo-hotel',
            name: 'Grand Palace Demo Hotel',
            description: 'Seed hotel used for event hall and event module data.',
            address: '123 Lake View Road',
            city: 'Dhaka',
            country: 'Bangladesh',
            postalCode: '1212',
            phone: '+8801700000000',
            email: 'hello@grandpalace.test',
            website: 'https://grandpalace.test',
            published: true,
            publishedAt: now,
            planTier: PlanTier.PRO,
            ownerId: owner.id,
        },
    });

    /**
     * Dependency 3: Event halls
     * Events can optionally use hallId, so halls are created before events.
     */
    const grandBallroom = await prisma.eventHall.upsert({
        where: {
            hotelId_slug: {
                hotelId: hotel.id,
                slug: 'grand-ballroom',
            },
        },
        update: {
            name: 'Grand Ballroom',
            capacity: 450,
            supportedEventTypes: [EventType.WEDDING, EventType.CONFERENCE, EventType.CORPORATE],
            facilities: ['Stage', 'LED wall', 'Sound system', 'Banquet seating', 'VIP lounge'],
            images: [
                'https://images.unsplash.com/photo-1519167758481-83f550bb49b3',
                'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3',
            ],
            pricing: {
                basePrice: 2500,
                hourlyPrice: 350,
                perDayPrice: 6000,
            },
            availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
        },
        create: {
            hotelId: hotel.id,
            name: 'Grand Ballroom',
            slug: 'grand-ballroom',
            capacity: 450,
            supportedEventTypes: [EventType.WEDDING, EventType.CONFERENCE, EventType.CORPORATE],
            facilities: ['Stage', 'LED wall', 'Sound system', 'Banquet seating', 'VIP lounge'],
            images: [
                'https://images.unsplash.com/photo-1519167758481-83f550bb49b3',
                'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3',
            ],
            pricing: {
                basePrice: 2500,
                hourlyPrice: 350,
                perDayPrice: 6000,
            },
            availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
        },
    });

    const skyDeck = await prisma.eventHall.upsert({
        where: {
            hotelId_slug: {
                hotelId: hotel.id,
                slug: 'sky-deck',
            },
        },
        update: {
            name: 'Sky Deck',
            capacity: 180,
            supportedEventTypes: [EventType.BIRTHDAY, EventType.POOL_PARTY, EventType.LIVE_EVENT],
            facilities: ['Open air deck', 'Pool access', 'DJ booth', 'Outdoor lighting'],
            images: [
                'https://images.unsplash.com/photo-1505236858219-8359eb29e329',
                'https://images.unsplash.com/photo-1566073771259-6a8506099945',
            ],
            pricing: {
                basePrice: 1200,
                hourlyPrice: 180,
                perDayPrice: 3200,
            },
            availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
        },
        create: {
            hotelId: hotel.id,
            name: 'Sky Deck',
            slug: 'sky-deck',
            capacity: 180,
            supportedEventTypes: [EventType.BIRTHDAY, EventType.POOL_PARTY, EventType.LIVE_EVENT],
            facilities: ['Open air deck', 'Pool access', 'DJ booth', 'Outdoor lighting'],
            images: [
                'https://images.unsplash.com/photo-1505236858219-8359eb29e329',
                'https://images.unsplash.com/photo-1566073771259-6a8506099945',
            ],
            pricing: {
                basePrice: 1200,
                hourlyPrice: 180,
                perDayPrice: 3200,
            },
            availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
        },
    });

    /**
     * Dependency 4: Events
     * Events need hotelId and can reference eventHall.id and user.id.
     */
    await prisma.event.upsert({
        where: {
            hotelId_slug: {
                hotelId: hotel.id,
                slug: 'spring-wedding-expo',
            },
        },
        update: {
            hallId: grandBallroom.id,
            title: 'Spring Wedding Expo',
            type: EventType.WEDDING,
            description: 'A premium wedding showcase with decorators, caterers, and planning vendors.',
            eventStatus: EventStatus.SCHEDULED,
            startDate: addDays(now, 14),
            endDate: addDays(now, 15),
            capacity: 300,
            ticketPrice: 45,
            thumbnail: 'https://images.unsplash.com/photo-1519741497674-611481863552',
            gallery: [
                'https://images.unsplash.com/photo-1469371670807-013ccf25f16a',
                'https://images.unsplash.com/photo-1519225421980-715cb0215aed',
            ],
            organizerInfo: {
                name: 'Grand Palace Events Team',
                phone: '+8801711111111',
                email: 'events@grandpalace.test',
            },
            createdBy: owner.id,
        },
        create: {
            hotelId: hotel.id,
            hallId: grandBallroom.id,
            title: 'Spring Wedding Expo',
            slug: 'spring-wedding-expo',
            type: EventType.WEDDING,
            description: 'A premium wedding showcase with decorators, caterers, and planning vendors.',
            eventStatus: EventStatus.SCHEDULED,
            startDate: addDays(now, 14),
            endDate: addDays(now, 15),
            capacity: 300,
            ticketPrice: 45,
            thumbnail: 'https://images.unsplash.com/photo-1519741497674-611481863552',
            gallery: [
                'https://images.unsplash.com/photo-1469371670807-013ccf25f16a',
                'https://images.unsplash.com/photo-1519225421980-715cb0215aed',
            ],
            organizerInfo: {
                name: 'Grand Palace Events Team',
                phone: '+8801711111111',
                email: 'events@grandpalace.test',
            },
            createdBy: owner.id,
        },
    });

    await prisma.event.upsert({
        where: {
            hotelId_slug: {
                hotelId: hotel.id,
                slug: 'rooftop-live-night',
            },
        },
        update: {
            hallId: skyDeck.id,
            title: 'Rooftop Live Night',
            type: EventType.LIVE_EVENT,
            description: 'Live music, poolside dining, and a rooftop city view experience.',
            eventStatus: EventStatus.APPROVED,
            startDate: addDays(now, 21),
            endDate: addHours(addDays(now, 21), 4),
            capacity: 150,
            ticketPrice: 25,
            thumbnail: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4',
            gallery: [
                'https://images.unsplash.com/photo-1492684223066-81342ee5ff30',
                'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7',
            ],
            organizerInfo: {
                name: 'Sky Deck Operations',
                phone: '+8801722222222',
                email: 'skydeck@grandpalace.test',
            },
            createdBy: owner.id,
        },
        create: {
            hotelId: hotel.id,
            hallId: skyDeck.id,
            title: 'Rooftop Live Night',
            slug: 'rooftop-live-night',
            type: EventType.LIVE_EVENT,
            description: 'Live music, poolside dining, and a rooftop city view experience.',
            eventStatus: EventStatus.APPROVED,
            startDate: addDays(now, 21),
            endDate: addHours(addDays(now, 21), 4),
            capacity: 150,
            ticketPrice: 25,
            thumbnail: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4',
            gallery: [
                'https://images.unsplash.com/photo-1492684223066-81342ee5ff30',
                'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7',
            ],
            organizerInfo: {
                name: 'Sky Deck Operations',
                phone: '+8801722222222',
                email: 'skydeck@grandpalace.test',
            },
            createdBy: owner.id,
        },
    });

    console.log('Seed completed successfully.');
    console.table({
        user: owner.email,
        hotel: hotel.slug,
        eventHalls: 'grand-ballroom, sky-deck',
        events: 'spring-wedding-expo, rooftop-live-night',
    });
};

main()
    .catch((error) => {
        console.error('Seed failed:', error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
