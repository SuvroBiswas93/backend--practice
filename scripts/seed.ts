import { UserRole } from '../src/generated/prisma/enums';
import { prisma } from '../src/lib/prisma';
import { seedAmenities } from './seeds/amenity.seed';
import { seedCurrencies } from './seeds/currency.seed';
import { seedEventBooking } from './seeds/event-booking.seed';
import { seedGallery } from './seeds/gallery.seed';
import { hotelRelatedModule } from './seeds/hotel-related';
import { seedHotels } from './seeds/hotel.seed';
import { seedPermissions } from './seeds/permissions.seed';
import { seedReservations } from './seeds/reservation.seed';
import { seedGlobalRoles } from './seeds/roles.seed';
import { roomRelatedModule } from './seeds/room-related';
import { staffRelatedModule } from './seeds/staff-related';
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
    const hotels = await seedHotels(3);
    console.log('');

    // ── 5. Hotel-specific seeds ──
    console.log('📦 Step 5: Seeding hotel-specific data');
    await hotelRelatedModule(hotels);
    console.log('');

    // ── 6. Room types & rooms ──
    console.log('📦 Step 6: Seeding room types & rooms');
    await roomRelatedModule(hotels);
    console.log('');

    // ── 7. Users ──
    console.log('📦 Step 7: Seeding users');
    const { owners, admin, staffUsers } = await seedUsers();

    // Assign each owner to their respective hotel
    for (let i = 0; i < owners.length; i++) {
        await seedStaffAssignments(owners[i]!.id, hotels[i]!.id, UserRole.HOTEL_OWNER);
    }

    // Assign admin to all hotels
    for (const hotel of hotels) {
        await seedStaffAssignments(admin.id, hotel.id, UserRole.HOTEL_ADMIN);
    }

    // Assign staff to all hotels
    await staffRelatedModule({ hotels, staffUsers });
    console.log('');

    // ── 8. Currencies ──
    console.log('📦 Step 8: Seeding currencies');
    await seedCurrencies(hotels);
    console.log('');

    // ── 9. Reservations (guests, coupons, payments, reservations) ──
    console.log('📦 Step 9: Seeding reservations');
    await seedReservations(hotels);
    console.log('');

    // ── 10. Event bookings ──
    console.log('📦 Step 10: Seeding event bookings');
    await seedEventBooking(hotels);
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
