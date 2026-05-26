import { prisma } from '@lib/prisma';

async function main() {
    console.log('Connecting to database...');

    // 1. Create a dummy Hotel
    const hotel = await prisma.hotel.create({
        data: {
            slug: `dummy-hotel-${Date.now()}`,
            name: 'Dummy Grand Hotel',
            description: 'Dummy hotel used for room seeding.',
            addressId: '11111111-1111-4111-8111-111111111111',
            phone: '+8801700000000',
            email: 'dummy-grand-hotel@example.com',
            locationLat: 23.7937,
            locationLng: 90.4066,
            logoUrl: 'https://cdn.example.com/logo.png',
            faviconUrl: 'https://cdn.example.com/favicon.ico',
            templateId: '22222222-2222-4222-8222-222222222222',
            socialLinksId: '33333333-3333-4333-8333-333333333333',
            domainId: '44444444-4444-4444-8444-444444444444',
            subscriptionId: '55555555-5555-4555-8555-555555555555',
            themeId: '66666666-6666-4666-8666-666666666666',
        }
    });
    console.log(`Created Dummy Hotel: ${hotel.id}`);

    // 2. Create a Room with all fields populated
    const room = await prisma.room.create({
        data: {
            hotelId: hotel.id,
            slug: `luxury-suite-${Date.now()}`,
            name: 'Luxury Ocean View Suite',
            description: 'A beautiful luxury suite with an ocean view, providing ultimate comfort and elegance. Perfect for a relaxing getaway.',
            shortDescription: 'Luxury suite with stunning ocean view.',

            // Pricing
            pricePerNight: 250.00,
            cleaningFee: 30.00,
            serviceFee: 20.00,

            // Capacity
            maxGuests: 4,
            maxAdults: 2,
            maxChildren: 2,

            // Details
            sizeSqm: 65,
            bedType: 'KING',
            bedCount: 1,

            // Photos (RoomPhoto relation)
            photos: {
                create: [
                    { url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80' },
                    { url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80' },
                    { url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80' },
                ]
            },

            // Amenities
            amenities: ['WIFI', 'AIR_CONDITIONING', 'SMART_TV', 'MINIBAR', 'OCEAN_VIEW', 'ROOM_SERVICE', 'BALCONY'],

            // Status
            isActive: true,
            sortOrder: 1
        }
    });
    console.log(`\nSuccessfully created dummy Room!`);
    console.log(`Room Name: ${room.name}`);
    console.log(`Room ID: ${room.id}`);
    console.log(`Hotel ID: ${room.hotelId}`);

    console.log('\nAll required data successfully inserted!');
}

main()
    .catch((e) => {
        console.error('Error inserting dummy data:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
