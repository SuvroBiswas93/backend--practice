import { seedRooms, seedRoomTypes } from './room.seed';

export async function roomRelatedModule(hotels: any[]) {
    for (const hotel of hotels) {
        console.log(`  🏨 Processing: ${hotel.name}`);
        const roomTypes = await seedRoomTypes(hotel.id);
        const roomTypeIds = roomTypes.map((rt) => rt.id);
        await seedRooms(roomTypeIds);
    }
}
