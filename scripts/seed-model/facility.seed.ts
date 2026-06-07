import { faker } from '@faker-js/faker';
import { prisma } from '../../src/lib/prisma';
import { FacilityType, PricingType, FacilityAvailabilityStatus, Prisma } from '../../src/generated/prisma/client';

export default async function seedFacilities(hotelId: string) {
    const facilities = [
        {
            type: FacilityType.POOL,
            title: 'Olympic Swimming Pool',
            priceType: PricingType.FREE,
            price: 0,
            hotelId,
        },
        {
            type: FacilityType.GYM,
            title: 'Fully Equipped Gym',
            priceType: PricingType.PER_HOUR,
            price: 15,
            hotelId,
        },
        {
            type: FacilityType.SPA,
            title: 'Relaxing Spa & Wellness',
            priceType: PricingType.PER_SLOT,
            price: 50,
            hotelId,
        },
        {
            type: FacilityType.RESTAURANT,
            title: 'Gourmet Restaurant',
            priceType: PricingType.FREE,
            price: 0,
            hotelId,
        }
    ];

    console.log(`Seeding facilities for hotel: ${hotelId}`);
    
    // Check if facilities already exist to avoid duplicates if run multiple times
    const existingFacilities = await prisma.facility.count({ where: { hotelId } });
    if (existingFacilities > 0) {
        console.log(`Facilities already exist for hotel: ${hotelId}. Skipping.`);
        return;
    }

    await Promise.all(
        facilities.map((facility) =>
            prisma.facility.create({
                data: facility,
            })
        )
    );
}
