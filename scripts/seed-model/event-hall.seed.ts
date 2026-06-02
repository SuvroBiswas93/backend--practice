import { faker } from '@faker-js/faker';
import { EventHallAvailabilityStatus, EventType } from '../../src/generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';

interface SeedEventHallsOptions {
    hotelId: string;
}

export const seedEventHalls = async (options: SeedEventHallsOptions) => {
    const { hotelId } = options;

    // Dependency 3: Event halls with varied faker data
    const hallNames = ['Grand Ballroom', 'Sky Deck', 'Crystal Garden', 'Emerald Suite', 'Diamond Hall'];
    const hallSlugs = ['grand-ballroom', 'sky-deck', 'crystal-garden', 'emerald-suite', 'diamond-hall'];

    const eventHalls = await Promise.all(
        hallNames.map((name, index) =>
            prisma.eventHall.upsert({
                where: {
                    hotelId_slug: {
                        hotelId,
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
                    hotelId,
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

    return eventHalls;
};
