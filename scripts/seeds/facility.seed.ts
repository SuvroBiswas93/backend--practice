import { prisma } from '@db';

const facilityNames = [
    'Olympic Swimming Pool',
    'Fully Equipped Gym',
    'Relaxing Spa & Wellness',
    'Gourmet Restaurant',
    'Business Center',
    'Kids Play Area',
    'Parking Garage',
    'Laundry Service',
];

export const seedFacilities = async (hotelId: string) => {
    console.log(`  └─ Seeding facilities for hotel: ${hotelId}`);

    const results = await Promise.all(
        facilityNames.map((name) =>
            prisma.facility.upsert({
                where: { hotelId_name: { hotelId, name } },
                update: {},
                create: { hotelId, name },
            }),
        ),
    );

    console.log(`  ├─ ${results.length} facilities upserted`);
    return results;
};
