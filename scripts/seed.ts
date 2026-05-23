import { faker } from '@faker-js/faker';
import { EventHallAvailabilityStatus, EventStatus, EventType, HotelStatus, PlanTier, UserRole, UserStatus } from '../src/generated/prisma/enums';
import { prisma } from '../src/lib/prisma';
import { seedGallery } from './seed-model/gallery.seed';
import { seedEventBooking } from './seed-model/event-booking.seed';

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
            }),
        ),
    );

    /**
     * Dependency 2: Create multiple hotels with faker data
     */
    const hotelConfigs = [
        {
            slug: 'grand-palace-demo-hotel',
            name: 'Grand Palace Demo Hotel',
            city: 'Dhaka',
            country: 'Bangladesh',
            description: '5-star luxury hotel with world-class amenities and services',
            primaryColor: '#3B82F6',
            secondaryColor: '#1E40AF',
            published: true,
            status: HotelStatus.ACTIVE,
            planTier: PlanTier.PRO,
        },
        {
            slug: 'paradise-resort-hotel',
            name: 'Paradise Resort Hotel',
            city: 'Chittagong',
            country: 'Bangladesh',
            description: 'Beachfront resort with stunning views and premium accommodations',
            primaryColor: '#EC4899',
            secondaryColor: '#BE185D',
            published: true,
            status: HotelStatus.ACTIVE,
            planTier: PlanTier.PRO,
        },
        {
            slug: 'royal-heritage-palace',
            name: 'Royal Heritage Palace',
            city: 'Sylhet',
            country: 'Bangladesh',
            description: 'Historic luxury palace hotel with traditional architecture',
            primaryColor: '#8B5CF6',
            secondaryColor: '#6D28D9',
            published: false,
            status: HotelStatus.INACTIVE,
            planTier: PlanTier.STARTER,
        },
    ];

    const hotels = await Promise.all(
        hotelConfigs.map((config) =>
            prisma.hotel.upsert({
                where: { slug: config.slug },
                update: {
                    name: config.name,
                    description: config.description,
                    address: faker.location.streetAddress(),
                    city: config.city,
                    country: config.country,
                    postalCode: faker.location.zipCode('####'),
                    phone: '+88017' + faker.string.numeric(8),
                    email: faker.internet.email(),
                    website: faker.internet.url(),
                    primaryColor: config.primaryColor,
                    secondaryColor: config.secondaryColor,
                    fontFamily: 'Inter',
                    published: config.published,
                    publishedAt: config.published ? now : null,
                    status: config.status,
                    planTier: config.planTier,
                    ownerId: owner.id,
                    seoConfig: {
                        metaTitle: `${config.name} - Luxury Hotel`,
                        metaDescription: config.description,
                        metaKeywords: `luxury hotel, ${config.city}, accommodation, 5-star`,
                    },
                },
                create: {
                    slug: config.slug,
                    name: config.name,
                    description: config.description,
                    address: faker.location.streetAddress(),
                    city: config.city,
                    country: config.country,
                    postalCode: faker.location.zipCode('####'),
                    phone: '+88017' + faker.string.numeric(8),
                    email: faker.internet.email(),
                    website: faker.internet.url(),
                    primaryColor: config.primaryColor,
                    secondaryColor: config.secondaryColor,
                    fontFamily: 'Inter',
                    published: config.published,
                    publishedAt: config.published ? now : null,
                    status: config.status,
                    planTier: config.planTier,
                    ownerId: owner.id,
                    seoConfig: {
                        metaTitle: `${config.name} - Luxury Hotel`,
                        metaDescription: config.description,
                        metaKeywords: `luxury hotel, ${config.city}, accommodation, 5-star`,
                    },
                },
            }),
        ),
    );

    const hotel = hotels[0]!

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
                    supportedEventTypes: [EventType.WEDDING, EventType.CONFERENCE, EventType.CORPORATE, EventType.BIRTHDAY],
                    facilities: [faker.company.buzzPhrase(), faker.company.buzzPhrase(), faker.company.buzzPhrase()],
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
                    supportedEventTypes: [EventType.WEDDING, EventType.CONFERENCE, EventType.CORPORATE, EventType.BIRTHDAY],
                    facilities: [faker.company.buzzPhrase(), faker.company.buzzPhrase(), faker.company.buzzPhrase()],
                    pricing: {
                        basePrice: faker.number.int({ min: 1000, max: 5000 }),
                        hourlyPrice: faker.number.int({ min: 100, max: 500 }),
                        perDayPrice: faker.number.int({ min: 3000, max: 10000 }),
                    },
                    availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
                },
            }),
        ),
    );

    /**
     * Dependency 4: Multiple events with faker data
     */
    const eventTitles = ['Spring Wedding Expo', 'Rooftop Live Night', 'Corporate Conference 2026', 'Birthday Bash Celebration', 'Product Launch Event'];
    const eventSlugs = ['spring-wedding-expo', 'rooftop-live-night', 'corporate-conference-2026', 'birthday-bash', 'product-launch-2026'];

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
            }),
        ),
    );

    /**
     * Dependency 5: Gallery items with varied media types
     */
    const galleries = await seedGallery({
        hotelId: hotel.id,
        userId: owner.id,
        hotelName: hotel.name,
    });

    /**
     * Dependency 6: Event bookings for the created events
     */
    await seedEventBooking();

    console.log('✅ Seed completed successfully!');
    console.table({
        users: `${1 + 1 + staffUsers.length} total (1 owner, 1 admin, ${staffUsers.length} staff)`,
        hotels: `${hotels.length} hotels created (${hotels.filter((h) => h.published).length} published)`,
        eventHalls: `${eventHalls.length} halls created`,
        events: `${eventTitles.length} events created`,
        galleries: `${galleries.length} gallery items created`,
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
