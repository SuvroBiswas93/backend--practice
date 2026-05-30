// ═══════════════════════════════════════════════════════════════════════════════════
// Room Module Seed — Section 112
// ═══════════════════════════════════════════════════════════════════════════════════
// Seeds 5 room variants (Standard Single, Deluxe Double, Executive Suite,
// Family Room, Penthouse Suite) under the given hotel ID.
// Uses upsert so it's safe to re-run.
// ═══════════════════════════════════════════════════════════════════════════════════

import { RoomBedType, RoomStatus } from '../../src/generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';

interface RoomSeedConfig {
    slug: string;
    name: string;
    description: string;
    shortDescription: string;
    pricePerNight: number;
    cleaningFee?: number;
    serviceFee?: number;
    maxGuests: number;
    maxAdults: number;
    maxChildren: number;
    minStay?: number;
    bedType: RoomBedType;
    bedCount?: number;
    sizeSqm?: number;
    checkInTime?: string;
    checkOutTime?: string;
    amenities: string[];
}

const roomConfigs: RoomSeedConfig[] = [
    {
        slug: 'standard-single',
        name: 'Standard Single Room',
        description: 'A cozy single room with essential amenities for solo travelers.',
        shortDescription: 'Cozy single room',
        pricePerNight: 80,
        maxGuests: 1,
        maxAdults: 1,
        maxChildren: 0,
        bedType: RoomBedType.SINGLE,
        amenities: ['Wi-Fi', 'TV', 'Air Conditioning', 'Work Desk'],
    },
    {
        slug: 'deluxe-double',
        name: 'Deluxe Double Room',
        description: 'Spacious double room with a queen bed and city view.',
        shortDescription: 'Spacious double room',
        pricePerNight: 150,
        maxGuests: 2,
        maxAdults: 2,
        maxChildren: 1,
        bedType: RoomBedType.QUEEN,
        amenities: ['Wi-Fi', 'TV', 'Air Conditioning', 'Mini Bar', 'City View'],
    },
    {
        slug: 'executive-suite',
        name: 'Executive Suite',
        description: 'Premium suite with separate living area, king bed, and ocean view.',
        shortDescription: 'Premium ocean-view suite',
        pricePerNight: 350,
        cleaningFee: 50,
        serviceFee: 25,
        maxGuests: 4,
        maxAdults: 3,
        maxChildren: 2,
        minStay: 2,
        bedType: RoomBedType.KING,
        bedCount: 2,
        sizeSqm: 85,
        checkInTime: '15:00',
        checkOutTime: '11:00',
        amenities: ['Wi-Fi', 'TV', 'Air Conditioning', 'Mini Bar', 'Ocean View', 'Jacuzzi', 'Butler Service'],
    },
    {
        slug: 'family-room',
        name: 'Family Room',
        description: 'Large room with twin beds and extra space for families.',
        shortDescription: 'Spacious family room',
        pricePerNight: 200,
        cleaningFee: 35,
        maxGuests: 5,
        maxAdults: 2,
        maxChildren: 3,
        bedType: RoomBedType.TWIN,
        bedCount: 3,
        sizeSqm: 60,
        amenities: ['Wi-Fi', 'TV', 'Air Conditioning', 'Kitchenette', 'Children Play Area'],
    },
    {
        slug: 'penthouse-suite',
        name: 'Penthouse Suite',
        description: 'The ultimate luxury experience on the top floor with panoramic views.',
        shortDescription: 'Ultimate luxury penthouse',
        pricePerNight: 800,
        cleaningFee: 100,
        serviceFee: 50,
        maxGuests: 6,
        maxAdults: 4,
        maxChildren: 2,
        minStay: 3,
        bedType: RoomBedType.SUITE,
        bedCount: 3,
        sizeSqm: 150,
        checkInTime: '14:00',
        checkOutTime: '12:00',
        amenities: ['Wi-Fi', 'TV', 'Air Conditioning', 'Mini Bar', 'Panoramic View', 'Private Pool', 'Sauna', 'Personal Chef'],
    },
];

export const seedRooms = async (hotelId: string) => {
    console.log(`  └─ Seeding ${roomConfigs.length} rooms (Section 112)...`);

    const roomPromises = roomConfigs.map((config) =>
        prisma.room.upsert({
            where: {
                hotelId_slug: {
                    hotelId,
                    slug: config.slug,
                },
            },
            update: {
                name: config.name,
                description: config.description,
                shortDescription: config.shortDescription,
                pricePerNight: config.pricePerNight,
                cleaningFee: config.cleaningFee ?? null,
                serviceFee: config.serviceFee ?? null,
                maxGuests: config.maxGuests,
                maxAdults: config.maxAdults,
                maxChildren: config.maxChildren,
                minStay: config.minStay ?? 1,
                bedType: config.bedType,
                bedCount: config.bedCount ?? 1,
                sizeSqm: config.sizeSqm ?? null,
                checkInTime: config.checkInTime ?? null,
                checkOutTime: config.checkOutTime ?? null,
                amenities: config.amenities,
                status: RoomStatus.ACTIVE,
            },
            create: {
                hotelId,
                slug: config.slug,
                name: config.name,
                description: config.description,
                shortDescription: config.shortDescription,
                pricePerNight: config.pricePerNight,
                cleaningFee: config.cleaningFee ?? null,
                serviceFee: config.serviceFee ?? null,
                maxGuests: config.maxGuests,
                maxAdults: config.maxAdults,
                maxChildren: config.maxChildren,
                minStay: config.minStay ?? 1,
                maxStay: 30,
                bedType: config.bedType,
                bedCount: config.bedCount ?? 1,
                sizeSqm: config.sizeSqm ?? null,
                checkInTime: config.checkInTime ?? null,
                checkOutTime: config.checkOutTime ?? null,
                amenities: config.amenities,
                status: RoomStatus.ACTIVE,
            },
        }),
    );

    const rooms = await Promise.all(roomPromises);
    console.log(`  ├─ ${rooms.length} rooms upserted`);
    return rooms;
};
