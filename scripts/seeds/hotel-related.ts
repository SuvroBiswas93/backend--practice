import { seedEventStatuses, seedEventTypes } from './event.seed';
import { seedFacilities } from './facility.seed';
import { seedHotelRoles } from './roles.seed';
import { seedEventHalls } from './event-hall.seed';
import { seedEvents } from './event.seed';
import { prisma } from '@db';

export async function hotelRelatedModule(hotels: any[]) {
    for (const hotel of hotels) {
        console.log(`  🏨 Processing: ${hotel.name} (${hotel.slug})`);

        await seedHotelRoles(hotel.id);
        await seedFacilities(hotel.id);
        await seedEventTypes(hotel.id);
        await seedEventStatuses(hotel.id);

        const facilities = await prisma.facility.findMany({ where: { hotelId: hotel.id } });
        const eventHalls = await seedEventHalls({ hotelId: hotel.id, facilities });

        await seedEvents({ hotelId: hotel.id, eventHalls });
    }
}
