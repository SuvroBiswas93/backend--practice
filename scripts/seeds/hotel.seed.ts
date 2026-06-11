import { prisma } from '@db';
import { faker } from '@faker-js/faker';

export interface SeedHotelConfig {
    slug: string;
    name: string;
    description?: string;
    phone?: string;
    email?: string;
}

const defaultHotels: SeedHotelConfig[] = [
    { slug: 'grand-palace-hotel', name: 'Grand Palace Hotel', phone: '+8801712345678', email: 'info@grandpalace.com' },
    { slug: 'sea-view-resort', name: 'Sea View Resort', phone: '+8801798765432', email: 'info@seaview.com' },
    { slug: 'mountain-lodge', name: 'Mountain Lodge', phone: '+8801765432109', email: 'info@mountainlodge.com' },
    { slug: 'city-center-inn', name: 'City Center Inn', phone: '+8801743210987', email: 'info@citycenterinn.com' },
    { slug: 'lakeview-cottage', name: 'Lakeview Cottage', phone: '+8801755551234', email: 'info@lakeviewcottage.com' },
];

export const seedHotels = async (count: number = 5) => {
    console.log(`  └─ Seeding ${count} hotels...`);

    const hotels = await Promise.all(
        Array.from({ length: count }).map((_, i) => {
            const config = defaultHotels[i];
            const slug = config?.slug ?? `hotel-${i}`;
            const name = config?.name ?? `Hotel ${i}`;

            return prisma.hotel.upsert({
                where: { slug },
                update: {
                    name,
                    description: `A beautiful ${name.toLowerCase()} offering premium hospitality services.`,
                    phone: config?.phone ?? '+88017' + faker.string.numeric(8),
                    email: config?.email ?? faker.internet.email(),
                },
                create: {
                    slug,
                    name,
                    description: `A beautiful ${name.toLowerCase()} offering premium hospitality services.`,
                    phone: config?.phone ?? '+88017' + faker.string.numeric(8),
                    email: config?.email ?? faker.internet.email(),
                    locationLat: faker.location.latitude(),
                    locationLng: faker.location.longitude(),
                    logoUrl: faker.image.avatar(),
                    faviconUrl: faker.image.avatar(),
                },
            });
        }),
    );

    console.log(`  ├─ ${hotels.length} hotels upserted`);
    return hotels;
};
