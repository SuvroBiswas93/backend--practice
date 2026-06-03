import { prisma } from '../src/lib/prisma';
import { seedUsers } from './seed-model/user.seed';
import { seedHotels } from './seed-model/hotel.seed';
import { seedEventHalls } from './seed-model/event-hall.seed';
import { seedEvents } from './seed-model/event.seed';
import { seedGallery } from './seed-model/gallery.seed';
import { seedEventBooking } from './seed-model/event-booking.seed';
import { seedAmenities } from './seed-model/amenity.seed';

const main = async () => {
    console.log('🌱 Starting database seeding with modular seeds...');

    // 1. Seed Users
    const { owner, admin, staffUsers } = await seedUsers();

    // 2. Seed Amenities (global)
    const amenities = await seedAmenities();

    // 3. Seed Hotels
    const hotels = await seedHotels({ ownerId: owner.id });
    const hotel = hotels[0]!;

    // 4. Seed Event Halls
    const eventHalls = await seedEventHalls({ hotelId: hotel.id });

    // 5. Seed Events
    const { eventTitles } = await seedEvents({
        hotelId: hotel.id,
        eventHalls,
        createdBy: owner.id,
    });

    // 6. Seed Galleries
    const galleries = await seedGallery({
        hotelId: hotel.id,
        userId: owner.id,
        hotelName: hotel.name,
    });

    /**
     * Dependency 7: Event bookings for the created events
     */
    await seedEventBooking();

    console.log('✅ Seed completed successfully!');
    console.table({
        users: `${1 + 1 + staffUsers.length} total (1 owner, 1 admin, ${staffUsers.length} staff)`,
        amenities: `${amenities.length} amenities seeded`,
        hotels: `${hotels.length} hotels created`,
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
