import { faker } from '@faker-js/faker';
import { EventStatus, EventType } from '../../src/generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';

interface SeedEventsOptions {
    hotelId: string;
    eventHalls: Array<{ id: string }>;
    createdBy: string;
}

const addDays = (date: Date, days: number) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate;
};

export const seedEvents = async (options: SeedEventsOptions) => {
    const { hotelId, eventHalls, createdBy } = options;
    const now = new Date();

    // Dependency 4: Multiple events with faker data
    const eventTitles = ['Spring Wedding Expo', 'Rooftop Live Night', 'Corporate Conference 2026', 'Birthday Bash Celebration', 'Product Launch Event'];
    const eventSlugs = ['spring-wedding-expo', 'rooftop-live-night', 'corporate-conference-2026', 'birthday-bash', 'product-launch-2026'];

    const events = await Promise.all(
        eventTitles.map((title, index) =>
            prisma.event.upsert({
                where: {
                    hotelId_slug: {
                        hotelId,
                        slug: eventSlugs[index]!,
                    },
                },
                update: {
                    hallId: eventHalls[index % eventHalls.length]!.id,
                    title,
                    type: Object.values(EventType)[index % Object.values(EventType).length]!,
                    description: faker.lorem.paragraphs(2),
                    eventStatus: Object.values(EventStatus)[index % Object.values(EventStatus).length] as EventStatus,
                    startDate: addDays(now, faker.number.int({ min: 5, max: 30 })),
                    endDate: addDays(now, faker.number.int({ min: 31, max: 45 })),
                    capacity: faker.number.int({ min: 50, max: 400 }),
                    ticketPrice: faker.number.int({ min: 10, max: 100 }),
                    organizerInfo: {
                        name: faker.person.fullName(),
                        phone: '+88017' + faker.string.numeric(8),
                        email: faker.internet.email(),
                    },
                    createdBy,
                },
                create: {
                    hotelId,
                    hallId: eventHalls[index % eventHalls.length]!.id,
                    title,
                    slug: eventSlugs[index]!,
                    type: Object.values(EventType)[index % Object.values(EventType).length]!,
                    description: faker.lorem.paragraphs(2),
                    eventStatus: Object.values(EventStatus)[index % Object.values(EventStatus).length] as EventStatus,
                    startDate: addDays(now, faker.number.int({ min: 5, max: 30 })),
                    endDate: addDays(now, faker.number.int({ min: 31, max: 45 })),
                    capacity: faker.number.int({ min: 50, max: 400 }),
                    ticketPrice: faker.number.int({ min: 10, max: 100 }),
                    organizerInfo: {
                        name: faker.person.fullName(),
                        phone: '+88017' + faker.string.numeric(8),
                        email: faker.internet.email(),
                    },
                    createdBy,
                },
            }),
        ),
    );

    return { events, eventTitles };
};
