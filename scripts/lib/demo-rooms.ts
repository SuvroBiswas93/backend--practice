export const DEMO_HOTEL_SLUG = 'grand-palace-demo-hotel';

export type DemoRoomPhoto = {
    url: string;
    thumbnailUrl?: string;
    caption?: string;
    sortOrder: number;
};

export type DemoRoomSeed = {
    slug: string;
    name: string;
    shortDescription: string;
    description: string;
    pricePerNight: number;
    cleaningFee: number;
    serviceFee: number;
    maxGuests: number;
    maxAdults: number;
    maxChildren: number;
    sizeSqm: number;
    bedType: string;
    bedCount: number;
    amenities: string[];
    sortOrder: number;
    photos: DemoRoomPhoto[];
};

export const DEMO_ROOM_SLUGS = [
    'deluxe-king',
    'standard-twin',
    'family-suite',
    'executive-room',
    'penthouse',
] as const;

export const DEMO_ROOMS: DemoRoomSeed[] = [
    {
        slug: 'deluxe-king',
        name: 'Deluxe King Room',
        shortDescription: 'Spacious king bed with city view',
        description:
            'Wake up to panoramic city views in our Deluxe King Room, featuring premium bedding, a work desk, and ensuite rain shower.',
        pricePerNight: 5500,
        cleaningFee: 500,
        serviceFee: 200,
        maxGuests: 2,
        maxAdults: 2,
        maxChildren: 1,
        sizeSqm: 32,
        bedType: 'King',
        bedCount: 1,
        amenities: ['WiFi', 'AC', 'Smart TV', 'Mini Bar', 'Room Service'],
        sortOrder: 1,
        photos: [
            {
                url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=400&q=80',
                caption: 'King bed and city view',
                sortOrder: 0,
            },
            {
                url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80',
                caption: 'Ensuite bathroom',
                sortOrder: 1,
            },
            {
                url: 'https://images.unsplash.com/photo-1631049301164-da64c423a0a4?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1631049301164-da64c423a0a4?auto=format&fit=crop&w=400&q=80',
                caption: 'Room overview',
                sortOrder: 2,
            },
        ],
    },
    {
        slug: 'standard-twin',
        name: 'Standard Twin Room',
        shortDescription: 'Comfortable twin beds for business travelers',
        description:
            'Efficiently designed twin room with ergonomic desk, high-speed WiFi, and daily housekeeping — ideal for short business stays.',
        pricePerNight: 3800,
        cleaningFee: 400,
        serviceFee: 150,
        maxGuests: 2,
        maxAdults: 2,
        maxChildren: 0,
        sizeSqm: 24,
        bedType: 'Twin',
        bedCount: 2,
        amenities: ['WiFi', 'AC', 'Work Desk', 'Kettle'],
        sortOrder: 2,
        photos: [
            {
                url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=400&q=80',
                caption: 'Twin beds',
                sortOrder: 0,
            },
            {
                url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=400&q=80',
                caption: 'Work area',
                sortOrder: 1,
            },
        ],
    },
    {
        slug: 'family-suite',
        name: 'Family Suite',
        shortDescription: 'Two-bedroom suite ideal for families',
        description:
            'A connecting two-bedroom suite with kitchenette, sofa bed, and balcony — perfect for families visiting Dhaka.',
        pricePerNight: 9200,
        cleaningFee: 800,
        serviceFee: 350,
        maxGuests: 5,
        maxAdults: 4,
        maxChildren: 2,
        sizeSqm: 58,
        bedType: 'King + Twin',
        bedCount: 3,
        amenities: ['WiFi', 'AC', 'Kitchenette', 'Sofa Bed', 'Balcony', 'Bathtub'],
        sortOrder: 3,
        photos: [
            {
                url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=400&q=80',
                caption: 'Living area',
                sortOrder: 0,
            },
            {
                url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=400&q=80',
                caption: 'Primary bedroom',
                sortOrder: 1,
            },
            {
                url: 'https://images.unsplash.com/photo-1598928506311-c55ded353306?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1598928506311-c55ded353306?auto=format&fit=crop&w=400&q=80',
                caption: 'Balcony view',
                sortOrder: 2,
            },
        ],
    },
    {
        slug: 'executive-room',
        name: 'Executive Room',
        shortDescription: 'Premium room with lounge access',
        description:
            'Executive floor room with club lounge access, Nespresso machine, plush bathrobes, and priority check-in.',
        pricePerNight: 7200,
        cleaningFee: 600,
        serviceFee: 300,
        maxGuests: 2,
        maxAdults: 2,
        maxChildren: 1,
        sizeSqm: 40,
        bedType: 'King',
        bedCount: 1,
        amenities: ['WiFi', 'AC', 'Lounge Access', 'Espresso Machine', 'Bathrobe'],
        sortOrder: 4,
        photos: [
            {
                url: 'https://images.unsplash.com/photo-1595576509058-0ad42c63010b?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1595576509058-0ad42c63010b?auto=format&fit=crop&w=400&q=80',
                caption: 'Executive king room',
                sortOrder: 0,
            },
            {
                url: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=400&q=80',
                caption: 'Lounge seating',
                sortOrder: 1,
            },
        ],
    },
    {
        slug: 'penthouse',
        name: 'Penthouse Suite',
        shortDescription: 'Top-floor suite with panoramic views',
        description:
            'Our signature penthouse spans the top floor with private terrace, jacuzzi, butler service, and 270° skyline views.',
        pricePerNight: 18500,
        cleaningFee: 1500,
        serviceFee: 500,
        maxGuests: 4,
        maxAdults: 4,
        maxChildren: 2,
        sizeSqm: 95,
        bedType: 'King',
        bedCount: 2,
        amenities: ['WiFi', 'AC', 'Private Terrace', 'Jacuzzi', 'Butler Service', 'Mini Bar'],
        sortOrder: 5,
        photos: [
            {
                url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80',
                caption: 'Penthouse living room',
                sortOrder: 0,
            },
            {
                url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=400&q=80',
                caption: 'Private terrace',
                sortOrder: 1,
            },
            {
                url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=400&q=80',
                caption: 'Master suite',
                sortOrder: 2,
            },
            {
                url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
                thumbnailUrl:
                    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80',
                caption: 'Skyline at dusk',
                sortOrder: 3,
            },
        ],
    },
];

export const DEMO_RATE_PLANS = [
    { name: 'Room Only', description: 'Room only, no meals', priceFactor: 1.0 },
    { name: 'Bed & Breakfast', description: 'Includes breakfast buffet', priceFactor: 1.15 },
    { name: 'Half Board', description: 'Breakfast and dinner included', priceFactor: 1.25 },
] as const;
