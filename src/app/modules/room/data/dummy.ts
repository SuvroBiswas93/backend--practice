import { type Room, BedType, Status } from '../room.interface';

export let mockRoomsDb: Room[] = [
    {
        id: '91a70f53-b451-4328-b57f-967281b4a383',
        hotelId: 'mock-hotel-123',
        name: 'Deluxe Ocean View',
        slug: 'deluxe-ocean-view',

        description: 'A beautiful room facing the sea.',
        shortDescription: null,

        pricePerNight: 250,
        cleaningFee: null,
        serviceFee: null,

        maxGuests: 2,
        maxAdults: 2,
        maxChildren: 0,

        minStay: 1,
        maxStay: 30,

        sizeSqm: null,

        checkInTime: null,
        checkOutTime: null,

        bedType: BedType.KING,
        bedCount: 1,

        amenities: ['WiFi', 'Air Con', 'Sea View'],
        photos: ['https://placehold.co/600x400/png'],

        isActive: true,
        status: Status.ACTIVE,

        sortOrder: 0,

        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },

    {
        id: 'a7c90526-e937-42a7-9a13-1a5f437aa694',
        hotelId: 'mock-hotel-123',
        name: 'Standard Twin',
        slug: 'standard-twin',

        description: 'Comfortable room for quick stays.',
        shortDescription: null,

        pricePerNight: 120,
        cleaningFee: null,
        serviceFee: null,

        maxGuests: 2,
        maxAdults: 2,
        maxChildren: 0,

        minStay: 1,
        maxStay: 30,

        sizeSqm: null,

        checkInTime: null,
        checkOutTime: null,

        bedType: BedType.TWIN,
        bedCount: 2,

        amenities: ['WiFi', 'TV'],
        photos: [],

        isActive: true,
        status: Status.ACTIVE,

        sortOrder: 1,

        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];
