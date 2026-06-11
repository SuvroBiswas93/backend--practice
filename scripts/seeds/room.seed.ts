import { prisma } from '@db';

interface RoomTypeSeedConfig {
    name: string;
    slug: string;
    sizeSqf?: number;
    pax: number;
}

interface RoomSeedConfig {
    number: string;
    floor: number;
}

const roomTypeConfigs: RoomTypeSeedConfig[] = [
    { name: 'Standard Single', slug: 'standard-single', sizeSqf: 250, pax: 1 },
    { name: 'Deluxe Double', slug: 'deluxe-double', sizeSqf: 350, pax: 2 },
    { name: 'Executive Suite', slug: 'executive-suite', sizeSqf: 650, pax: 4 },
    { name: 'Family Room', slug: 'family-room', sizeSqf: 500, pax: 5 },
    { name: 'Penthouse Suite', slug: 'penthouse-suite', sizeSqf: 1200, pax: 6 },
];

const roomConfigs: RoomSeedConfig[] = [
    { number: '101', floor: 1 },
    { number: '102', floor: 1 },
    { number: '103', floor: 1 },
    { number: '201', floor: 2 },
    { number: '202', floor: 2 },
    { number: '203', floor: 2 },
    { number: '301', floor: 3 },
    { number: '302', floor: 3 },
    { number: '401', floor: 4 },
    { number: '501', floor: 5 },
];

export const seedRoomTypes = async (hotelId: string) => {
    console.log(`  └─ Seeding room types for hotel: ${hotelId}`);

    const roomTypes = await Promise.all(
        roomTypeConfigs.map((config) =>
            prisma.roomType.upsert({
                where: { hotelId_slug: { hotelId, slug: config.slug } },
                update: {
                    name: config.name,
                    sizeSqf: config.sizeSqf ?? null,
                    pax: config.pax,
                },
                create: {
                    hotelId,
                    name: config.name,
                    slug: config.slug,
                    sizeSqf: config.sizeSqf ?? null,
                    pax: config.pax,
                },
            }),
        ),
    );

    console.log(`  ├─ ${roomTypes.length} room types upserted`);
    return roomTypes;
};

export const seedRooms = async (roomTypeIds: string[]) => {
    console.log(`  └─ Seeding ${roomConfigs.length} rooms...`);

    const rooms = await Promise.all(
        roomConfigs.map((config, index) => {
            const roomTypeId = roomTypeIds[index % roomTypeIds.length]!;
            return prisma.room.upsert({
                where: { roomTypeId_number: { roomTypeId, number: config.number } },
                update: { floor: config.floor },
                create: { roomTypeId, number: config.number, floor: config.floor },
            });
        }),
    );

    console.log(`  ├─ ${rooms.length} rooms upserted`);
    return rooms;
};
