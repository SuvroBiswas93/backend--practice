import { prisma } from '../src/lib/prisma';
import { defaultUserRole, seedAuthPermissions } from './seed-model/auth.seed';
import superAdmin from './seed-model/super-admin';
import { users } from './seed-model/user.seed';

const seedPrerequisites = async () => {
    console.log('🌱 Seeding prerequisite Hotels, RoomTypes, and Rooms...');

    // Create 2 hotels
    const hotelData = [
        { slug: 'grand-palace-hotel', name: 'Grand Palace Hotel', phone: '+8801712345678', email: 'info@grandpalace.com' },
        { slug: 'sea-view-resort', name: 'Sea View Resort', phone: '+8801798765432', email: 'info@seaview.com' },
    ];

    const hotels = await Promise.all(
        hotelData.map((data) =>
            prisma.hotel.upsert({
                where: { slug: data.slug },
                update: {},
                create: data,
            }),
        ),
    );
    console.log(`✅ Created ${hotels.length} hotels`);

    // Create room types for each hotel
    const roomTypeData = [
        { hotelId: hotels[0]!.id, name: 'Standard', slug: 'standard', pax: 2 },
        { hotelId: hotels[0]!.id, name: 'Deluxe', slug: 'deluxe', pax: 3 },
        { hotelId: hotels[1]!.id, name: 'Suite', slug: 'suite', pax: 4 },
    ];

    const roomTypes = await Promise.all(
        roomTypeData.map((data) =>
            prisma.roomType.upsert({
                where: { hotelId_slug: { hotelId: data.hotelId, slug: data.slug } },
                update: {},
                create: data,
            }),
        ),
    );
    console.log(`✅ Created ${roomTypes.length} room types`);

    // Create 5 rooms (matching what reservation seed needs)
    const roomData = [
        { roomTypeId: roomTypes[0]!.id, number: '101', floor: 1 },
        { roomTypeId: roomTypes[0]!.id, number: '102', floor: 1 },
        { roomTypeId: roomTypes[1]!.id, number: '201', floor: 2 },
        { roomTypeId: roomTypes[1]!.id, number: '202', floor: 2 },
        { roomTypeId: roomTypes[2]!.id, number: '301', floor: 3 },
    ];

    const rooms = await Promise.all(
        roomData.map((data) =>
            prisma.room.upsert({
                where: { roomTypeId_number: { roomTypeId: data.roomTypeId, number: data.number } },
                update: {},
                create: data,
            }),
        ),
    );
    console.log(`✅ Created ${rooms.length} rooms`);
};

const main = async () => {
    console.log('🌱 Starting database seeding with modular seeds...');
    // default roles
    // await defaultUserRole();

    // createHotelWithDefaultRoles({
    //     prisma,
    //     ownerId: 'super-admin-id',
    //     hotelData: {
    //         slug: 'grand-palace-hotel',
    //         name: 'Grand Palace Hotel',
    //         phone: '+8801712345678',
    //         email:
    //     },
    // });


    // // 0.1 seed roles and permissions
    await seedAuthPermissions();

    // // 0.2 seed super admin
    await superAdmin();



    // // 1. seed hotel owner, admin and staff users
    await users();

    // 1.5 seed prerequisite hotels, room types, and rooms
    // await seedPrerequisites();

    // 2. seed reservations
    // await seedReservations();

    console.log('✅ Seed completed successfully!');
};

main()
    .catch((error) => {
        console.error('Seed failed:', error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
