import { prisma } from '../src/lib/prisma';
import { faker } from '@faker-js/faker';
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

    console.log('🌱 Starting database seeding with faker...');

    /**
     * Dependency 1: Create multiple users with faker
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

    // Create admin user
    const admin = await prisma.user.upsert({
        where: { email: 'admin@hotelbuilder.test' },
        update: { firstName: faker.person.firstName(), lastName: faker.person.lastName() },
        create: {
            email: 'admin@hotelbuilder.test',
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            role: UserRole.ADMIN,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
            provider: 'email',
        },
    });

    // Create staff users
    const staffRoles = [UserRole.MANAGER, UserRole.RECEPTIONIST, UserRole.VIEWER] as const;
    const staffUsers = await Promise.all(
        Array.from({ length: 3 }).map((_, index) =>
            prisma.user.create({
                data: {
                    email: faker.internet.email(),
                    firstName: faker.person.firstName(),
                    lastName: faker.person.lastName(),
                    role: staffRoles[index] ?? UserRole.VIEWER,
                    status: UserStatus.ACTIVE,
                    emailVerified: true,
                    emailVerifiedAt: now,
                    provider: 'email',
                },
            })
        )
    );

    /**
     * Dependency 2: Hotel with faker data
     */
    const hotel = await prisma.hotel.upsert({
        where: { slug: 'grand-palace-demo-hotel' },
        update: {
            name: 'Grand Palace Demo Hotel',
            description: faker.company.catchPhrase(),
            address: faker.location.streetAddress(),
            city: 'Dhaka',
            country: 'Bangladesh',
            postalCode: faker.location.zipCode('####'),
            phone: '+88017' + faker.string.numeric(8),
            email: faker.internet.email(),
            website: faker.internet.url(),
            published: true,
            publishedAt: now,
            planTier: PlanTier.PRO,
            ownerId: owner.id,
        },
        create: {
            slug: 'grand-palace-demo-hotel',
            name: 'Grand Palace Demo Hotel',
            description: faker.company.catchPhrase(),
            address: faker.location.streetAddress(),
            city: 'Dhaka',
            country: 'Bangladesh',
            postalCode: faker.location.zipCode('####'),
            phone: '+88017' + faker.string.numeric(8),
            email: faker.internet.email(),
            website: faker.internet.url(),
            published: true,
            publishedAt: now,
            planTier: PlanTier.PRO,
            ownerId: owner.id,
        },
    });

    /**
     * Dependency 3: Event halls with varied faker data
     */
    const hallNames = ['Grand Ballroom', 'Sky Deck', 'Crystal Garden', 'Emerald Suite', 'Diamond Hall'];
    const hallSlugs = ['grand-ballroom', 'sky-deck', 'crystal-garden', 'emerald-suite', 'diamond-hall'];
    const eventHalls = await Promise.all(
        hallNames.map((name, index) =>
            prisma.eventHall.upsert({
                where: {
                    hotelId_slug: {
                        hotelId: hotel.id,
                        slug: hallSlugs[index]!,
                    },
                },
                update: {
                    name,
                    capacity: faker.number.int({ min: 100, max: 500 }),
                    supportedEventTypes: [
                        EventType.WEDDING,
                        EventType.CONFERENCE,
                        EventType.CORPORATE,
                        EventType.BIRTHDAY,
                    ],
                    facilities: [
                        faker.company.buzzPhrase(),
                        faker.company.buzzPhrase(),
                        faker.company.buzzPhrase(),
                    ],
                    pricing: {
                        basePrice: faker.number.int({ min: 1000, max: 5000 }),
                        hourlyPrice: faker.number.int({ min: 100, max: 500 }),
                        perDayPrice: faker.number.int({ min: 3000, max: 10000 }),
                    },
                    availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
                },
                create: {
                    hotelId: hotel.id,
                    name,
                    slug: hallSlugs[index]!,
                    capacity: faker.number.int({ min: 100, max: 500 }),
                    supportedEventTypes: [
                        EventType.WEDDING,
                        EventType.CONFERENCE,
                        EventType.CORPORATE,
                        EventType.BIRTHDAY,
                    ],
                    facilities: [
                        faker.company.buzzPhrase(),
                        faker.company.buzzPhrase(),
                        faker.company.buzzPhrase(),
                    ],
                    pricing: {
                        basePrice: faker.number.int({ min: 1000, max: 5000 }),
                        hourlyPrice: faker.number.int({ min: 100, max: 500 }),
                        perDayPrice: faker.number.int({ min: 3000, max: 10000 }),
                    },
                    availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
                },
            })
        )
    );

    /**
     * Dependency 4: Multiple events with faker data
     */
    const eventTitles = [
        'Spring Wedding Expo',
        'Rooftop Live Night',
        'Corporate Conference 2026',
        'Birthday Bash Celebration',
        'Product Launch Event',
    ];
    const eventSlugs = [
        'spring-wedding-expo',
        'rooftop-live-night',
        'corporate-conference-2026',
        'birthday-bash',
        'product-launch-2026',
    ];

    await Promise.all(
        eventTitles.map((title, index) =>
            prisma.event.upsert({
                where: {
                    hotelId_slug: {
                        hotelId: hotel.id,
                        slug: eventSlugs[index]!,
                    },
                },
                update: {
                    hallId: eventHalls[index % eventHalls.length]!.id,
                    title,
                    type: Object.values(EventType)[index % Object.values(EventType).length]!,
                    description: faker.lorem.paragraphs(2),
                    eventStatus: Object.values(EventStatus)[index % Object.values(EventStatus).length],
                    startDate: addDays(now, faker.number.int({ min: 5, max: 30 })),
                    endDate: addDays(now, faker.number.int({ min: 31, max: 45 })),
                    capacity: faker.number.int({ min: 50, max: 400 }),
                    ticketPrice: faker.number.int({ min: 10, max: 100 }),
                    organizerInfo: {
                        name: faker.person.fullName(),
                        phone: '+88017' + faker.string.numeric(8),
                        email: faker.internet.email(),
                    },
                    createdBy: owner.id,
                },
                create: {
                    hotelId: hotel.id,
                    hallId: eventHalls[index % eventHalls.length]!.id,
                    title,
                    slug: eventSlugs[index]!,
                    type: Object.values(EventType)[index % Object.values(EventType).length]!,
                    description: faker.lorem.paragraphs(2),
                    eventStatus: Object.values(EventStatus)[index % Object.values(EventStatus).length],
                    startDate: addDays(now, faker.number.int({ min: 5, max: 30 })),
                    endDate: addDays(now, faker.number.int({ min: 31, max: 45 })),
                    capacity: faker.number.int({ min: 50, max: 400 }),
                    ticketPrice: faker.number.int({ min: 10, max: 100 }),
                    organizerInfo: {
                        name: faker.person.fullName(),
                        phone: '+88017' + faker.string.numeric(8),
                        email: faker.internet.email(),
                    },
                    createdBy: owner.id,
                },
            })
        )
    );

    console.log('✅ Seed completed successfully!');
    console.table({
        users: `${1 + 1 + staffUsers.length} total (1 owner, 1 admin, ${staffUsers.length} staff)`,
        hotel: hotel.slug,
        eventHalls: `${eventHalls.length} halls created`,
        events: `${eventTitles.length} events created`,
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

