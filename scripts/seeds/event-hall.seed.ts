import { prisma } from '@db';
import { faker } from '@faker-js/faker';
import type { Facility } from '../../src/generated/prisma/client';
import { PricingType } from '../../src/generated/prisma/enums';

interface SeedEventHallsOptions {
    hotelId: string;
    facilities: Facility[];
}

const hallNames = ['Grand Ballroom', 'Sky Deck', 'Crystal Garden', 'Emerald Suite', 'Diamond Hall'];
const hallSlugs = ['grand-ballroom', 'sky-deck', 'crystal-garden', 'emerald-suite', 'diamond-hall'];

export const seedEventHalls = async (options: SeedEventHallsOptions) => {
    const { hotelId, facilities } = options;

    console.log(`  └─ Seeding event halls for hotel: ${hotelId}`);

    const eventHalls = await Promise.all(
        hallNames.map((name, index) =>
            prisma.eventHall.upsert({
                where: { hotelId_slug: { hotelId, slug: hallSlugs[index]! } },
                update: {
                    name,
                    capacity: faker.number.int({ min: 100, max: 500 }),
                    location: faker.location.streetAddress(),
                },
                create: {
                    hotelId,
                    name,
                    slug: hallSlugs[index]!,
                    capacity: faker.number.int({ min: 100, max: 500 }),
                    location: faker.location.streetAddress(),
                },
            }),
        ),
    );

    // Create EventHallPricing for each hall
    for (const hall of eventHalls) {
        await prisma.eventHallPricing.upsert({
            where: { id: `${hall.id}-standard` },
            update: { amount: faker.number.int({ min: 1000, max: 5000 }) },
            create: {
                id: `${hall.id}-standard`,
                hallId: hall.id,
                name: 'Standard Pricing',
                priceType: PricingType.DAILY,
                amount: faker.number.int({ min: 1000, max: 5000 }),
            },
        });
    }

    // Link facilities to event halls (each hall gets 2-3 facilities)
    for (const hall of eventHalls) {
        const shuffled = [...facilities].sort(() => Math.random() - 0.5).slice(0, 3);
        for (const facility of shuffled) {
            await prisma.eventHallFacility
                .upsert({
                    where: { hallId_facilityId: { hallId: hall.id, facilityId: facility.id } },
                    update: {},
                    create: { hallId: hall.id, facilityId: facility.id },
                })
                .catch(() => {});
        }
    }

    console.log(`  ├─ ${eventHalls.length} event halls upserted with pricing & facilities`);
    return eventHalls;
};
