import { faker } from '@faker-js/faker';
import { HotelStatus, PlanTier } from '../../src/generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';

interface SeedHotelsOptions {
    ownerId: string;
}

export const seedHotels = async (options: SeedHotelsOptions) => {
    const { ownerId } = options;
    const now = new Date();

    // Dependency 2: Create multiple hotels with faker data
    const hotelConfigs = [
        {
            slug: 'grand-palace-demo-hotel',
            name: 'Grand Palace Demo Hotel',
            city: 'Dhaka',
            country: 'Bangladesh',
            description: '5-star luxury hotel with world-class amenities and services',
            primaryColor: '#3B82F6',
            secondaryColor: '#1E40AF',
            published: true,
            status: HotelStatus.ACTIVE,
            planTier: PlanTier.PRO,
        },
        {
            slug: 'paradise-resort-hotel',
            name: 'Paradise Resort Hotel',
            city: 'Chittagong',
            country: 'Bangladesh',
            description: 'Beachfront resort with stunning views and premium accommodations',
            primaryColor: '#EC4899',
            secondaryColor: '#BE185D',
            published: true,
            status: HotelStatus.ACTIVE,
            planTier: PlanTier.PRO,
        },
        {
            slug: 'royal-heritage-palace',
            name: 'Royal Heritage Palace',
            city: 'Sylhet',
            country: 'Bangladesh',
            description: 'Historic luxury palace hotel with traditional architecture',
            primaryColor: '#8B5CF6',
            secondaryColor: '#6D28D9',
            published: false,
            status: HotelStatus.INACTIVE,
            planTier: PlanTier.STARTER,
        },
    ];

    const hotels = await Promise.all(
        hotelConfigs.map((config) =>
            prisma.hotel.upsert({
                where: { slug: config.slug },
                update: {
                    name: config.name,
                    description: config.description,
                    address: faker.location.streetAddress(),
                    city: config.city,
                    country: config.country,
                    postalCode: faker.location.zipCode('####'),
                    phone: '+88017' + faker.string.numeric(8),
                    email: faker.internet.email(),
                    website: faker.internet.url(),
                    primaryColor: config.primaryColor,
                    secondaryColor: config.secondaryColor,
                    fontFamily: 'Inter',
                    published: config.published,
                    publishedAt: config.published ? now : null,
                    status: config.status,
                    planTier: config.planTier,
                    ownerId,
                    seoConfig: {
                        metaTitle: `${config.name} - Luxury Hotel`,
                        metaDescription: config.description,
                        metaKeywords: `luxury hotel, ${config.city}, accommodation, 5-star`,
                    },
                },
                create: {
                    slug: config.slug,
                    name: config.name,
                    description: config.description,
                    address: faker.location.streetAddress(),
                    city: config.city,
                    country: config.country,
                    postalCode: faker.location.zipCode('####'),
                    phone: '+88017' + faker.string.numeric(8),
                    email: faker.internet.email(),
                    website: faker.internet.url(),
                    primaryColor: config.primaryColor,
                    secondaryColor: config.secondaryColor,
                    fontFamily: 'Inter',
                    published: config.published,
                    publishedAt: config.published ? now : null,
                    status: config.status,
                    planTier: config.planTier,
                    ownerId,
                    seoConfig: {
                        metaTitle: `${config.name} - Luxury Hotel`,
                        metaDescription: config.description,
                        metaKeywords: `luxury hotel, ${config.city}, accommodation, 5-star`,
                    },
                },
            }),
        ),
    );

    return hotels;
};
