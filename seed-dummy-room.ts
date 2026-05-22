import { prisma } from '@lib/prisma';

async function main() {
    console.log('Connecting to database...');

    // 1. Create a dummy User (owner)
    const user = await prisma.user.create({
        data: {
            email: `dummy-owner-${Date.now()}@example.com`,
            firstName: 'Dummy',
            lastName: 'Owner',
        }
    });
    console.log(`Created Dummy User: ${user.id}`);

    // 2. Create a dummy Hotel
    const hotel = await prisma.hotel.create({
        data: {
            slug: `dummy-hotel-${Date.now()}`,
            name: 'Dummy Grand Hotel',
            ownerId: user.id,
        }
    });
    console.log(`Created Dummy Hotel: ${hotel.id}`);

    // 3. Create a Room with all fields populated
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
