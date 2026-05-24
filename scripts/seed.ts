import { prisma } from '../src/lib/prisma';
import { seedEventBooking } from './seed-model/event-booking.seed';
import { seedEventHalls } from './seed-model/event-hall.seed';
import { seedEvents } from './seed-model/event.seed';
import { seedGallery } from './seed-model/gallery.seed';
import { seedHotels } from './seed-model/hotel.seed';
import { role } from './seed-model/role.seed';
import { seedUsers } from './seed-model/user.seed';

const main = async () => {
    console.log('🌱 Starting database seeding with modular seeds...');

    // 0. seed roles and permissions
    await role();

    // 1. Seed Users
    const { owner, admin, staffUsers } = await seedUsers();

    // 2. Seed Hotels
    const hotels = await seedHotels({ ownerId: owner.id });
    const hotel = hotels[0]!;

    // 3. Seed Event Halls
    const eventHalls = await seedEventHalls({ hotelId: hotel.id });

    // 4. Seed Events
    const { eventTitles } = await seedEvents({
        hotelId: hotel.id,
        eventHalls,
        createdBy: owner.id,
    });

    // 5. Seed Galleries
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
