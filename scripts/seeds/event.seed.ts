import { prisma } from '@db';
import { faker } from '@faker-js/faker';

interface SeedEventsOptions {
    hotelId: string;
    eventHalls: Array<{ id: string }>;
}

const addDays = (date: Date, days: number) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate;
};

const eventTypeNames = ['WEDDING', 'CORPORATE', 'CONFERENCE', 'BIRTHDAY', 'OTHER'] as const;
const eventStatusNames = ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'SCHEDULED', 'LIVE', 'COMPLETED', 'ARCHIVED'] as const;

export const seedEventTypes = async (hotelId: string) => {
    console.log(`  └─ Seeding event types for hotel: ${hotelId}`);

    const results = await Promise.all(
        eventTypeNames.map((name) =>
            prisma.eventType.upsert({
                where: { hotelId_name: { hotelId, name } },
                update: {},
                create: { hotelId, name },
            }),
        ),
    );

    console.log(`  ├─ ${results.length} event types upserted`);
    return results;
};

export const seedEventStatuses = async (hotelId: string) => {
    console.log(`  └─ Seeding event statuses for hotel: ${hotelId}`);

    const results = await Promise.all(
        eventStatusNames.map((name) =>
            prisma.eventStatus.upsert({
                where: { hotelId_name: { hotelId, name } },
                update: {},
                create: { hotelId, name },
            }),
        ),
    );

    console.log(`  ├─ ${results.length} event statuses upserted`);
    return results;
};

export const seedEvents = async (options: SeedEventsOptions) => {
    const { hotelId, eventHalls } = options;
    const now = new Date();

    const eventTypes = await prisma.eventType.findMany({ where: { hotelId } });
    const eventStatuses = await prisma.eventStatus.findMany({ where: { hotelId } });

    if (eventTypes.length === 0 || eventStatuses.length === 0) {
        console.log('  ⚠️  Event types or statuses not found. Skipping events.');
        return { events: [] };
    }

    const eventTitles = ['Spring Wedding Expo', 'Rooftop Live Night', 'Corporate Conference 2026', 'Birthday Bash Celebration', 'Product Launch Event'];
    const eventSlugs = ['spring-wedding-expo', 'rooftop-live-night', 'corporate-conference-2026', 'birthday-bash', 'product-launch-2026'];

    const events = await Promise.all(
        eventTitles.map((title, index) =>
            prisma.event.upsert({
                where: { hotelId_slug: { hotelId, slug: eventSlugs[index]! } },
                update: {
                    hallId: eventHalls[index % eventHalls.length]!.id,
                    title,
                    typeId: eventTypes[index % eventTypes.length]!.id,
                    statusId: eventStatuses[index % eventStatuses.length]!.id,
                    description: faker.lorem.paragraphs(2),
                    startDate: addDays(now, faker.number.int({ min: 5, max: 30 })),
                    endDate: addDays(now, faker.number.int({ min: 31, max: 45 })),
                    capacity: faker.number.int({ min: 50, max: 400 }),
                    ticketPrice: faker.number.int({ min: 10, max: 100 }),
                },
                create: {
                    hotelId,
                    hallId: eventHalls[index % eventHalls.length]!.id,
                    title,
                    slug: eventSlugs[index]!,
                    typeId: eventTypes[index % eventTypes.length]!.id,
                    statusId: eventStatuses[index % eventStatuses.length]!.id,
                    description: faker.lorem.paragraphs(2),
                    startDate: addDays(now, faker.number.int({ min: 5, max: 30 })),
                    endDate: addDays(now, faker.number.int({ min: 31, max: 45 })),
                    capacity: faker.number.int({ min: 50, max: 400 }),
                    ticketPrice: faker.number.int({ min: 10, max: 100 }),
                },
            }),
        ),
    );

    console.log(`  ├─ ${events.length} events upserted`);
    return { events };
};
