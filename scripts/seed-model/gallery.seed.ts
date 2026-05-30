import { faker } from '@faker-js/faker';

interface SeedGalleryParams {
    hotelId: string;
    userId: string;
    hotelName: string;
}

export const seedGallery = async (_params: SeedGalleryParams) => {
    console.log('  └─ Seeding gallery items...');
    return [];
};
