import { UserRole } from '../src/generated/prisma/enums';
import { prisma } from '../src/lib/prisma';
import { seedAmenities } from './seeds/amenity.seed';
import { seedCurrencies } from './seeds/currency.seed';
import { seedEventBooking } from './seeds/event-booking.seed';
import { seedEventHalls } from './seeds/event-hall.seed';
import { seedEventStatuses, seedEventTypes, seedEvents } from './seeds/event.seed';
import { seedFacilities } from './seeds/facility.seed';
import { seedGallery } from './seeds/gallery.seed';
import { seedHotels } from './seeds/hotel.seed';
import { seedPermissions } from './seeds/permissions.seed';
import { seedReservations } from './seeds/reservation.seed';
import { seedGlobalRoles, seedHotelRoles } from './seeds/roles.seed';
import { seedRoomTypes, seedRooms } from './seeds/room.seed';
import { seedSuperAdmin } from './seeds/super-admin.seed';
import { seedStaffAssignments, seedUsers } from './seeds/user.seed';

const main = async () => {
    console.log('🚀 Starting database seeding...\n');

    // ── 1. Independent seeds (no dependencies) ──
    console.log('📦 Step 1: Seeding independent data');
    await seedAmenities();
    await seedGallery();
    console.log('');

    // ── 2. Auth foundation (permissions & roles) ──
    console.log('📦 Step 2: Seeding auth foundation');
    await seedPermissions();
    await seedGlobalRoles();
    console.log('');

    // ── 3. Super admin ──
    console.log('📦 Step 3: Seeding super admin');
    await seedSuperAdmin();
    console.log('');

    // ── 4. Hotels ──
    console.log('📦 Step 4: Seeding hotels');
    const hotels = await seedHotels(5);
    console.log('');

    // ── 5. Hotel-specific seeds ──
    console.log('📦 Step 5: Seeding hotel-specific data');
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
    console.log('');

    // ── 6. Room types & rooms ──
    console.log('📦 Step 6: Seeding room types & rooms');
    for (const hotel of hotels) {
        console.log(`  🏨 Processing: ${hotel.name}`);
        const roomTypes = await seedRoomTypes(hotel.id);
        const roomTypeIds = roomTypes.map((rt) => rt.id);
        await seedRooms(roomTypeIds);
    }
    console.log('');

    // ── 7. Users ──
    console.log('📦 Step 7: Seeding users');
    const { owner, admin, staffUsers } = await seedUsers();

    const firstHotel = hotels[0]!;

    // Assign owner to first hotel
    await seedStaffAssignments(owner.id, firstHotel.id, UserRole.HOTEL_OWNER);

    // Assign admin to first hotel
    await seedStaffAssignments(admin.id, firstHotel.id, UserRole.HOTEL_ADMIN);

    // Assign staff to the first hotel
    const staffRoles = [UserRole.HOTEL_MANAGER, UserRole.HOTEL_RECEPTIONIST, UserRole.VIEWER] as const;
    for (let i = 0; i < staffUsers.length; i++) {
        const user = staffUsers[i];
        const role = staffRoles[i] ?? UserRole.VIEWER;
        if (user) {
            await seedStaffAssignments(user.id, firstHotel.id, role);
        }
    }
    console.log('');

    // ── 8. Currencies ──
    console.log('📦 Step 8: Seeding currencies');
    await seedCurrencies();
    console.log('');

    // ── 9. Reservations (guests, coupons, payments, reservations) ──
    console.log('📦 Step 9: Seeding reservations');
    await seedReservations();
    console.log('');

    // ── 10. Event bookings ──
    console.log('📦 Step 10: Seeding event bookings');
    await seedEventBooking();
    console.log('');

    console.log('✅ Seed completed successfully!');
};

main()
    .catch((error) => {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        process.exit(0);
    });
