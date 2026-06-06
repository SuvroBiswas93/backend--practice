import { faker } from '@faker-js/faker';
import { prisma } from '../../src/lib/prisma';

export const seedCurrencies = async () => {
    console.log('🌱 Seeding Currencies...');

    // Get existing hotels
    const hotels = await prisma.hotel.findMany({
        take: 10,
        select: { id: true },
    });

    if (hotels.length === 0) {
        console.log('⚠️  No hotels found. Skipping currency seed.');
        return;
    }

    // Currency types and their labels
    const currencyConfigs = [
        { currencyType: 'USD', currency: 'US Dollar' },
        { currencyType: 'EUR', currency: 'Euro' },
        { currencyType: 'GBP', currency: 'British Pound' },
        { currencyType: 'JPY', currency: 'Japanese Yen' },
        { currencyType: 'CAD', currency: 'Canadian Dollar' },
        { currencyType: 'AUD', currency: 'Australian Dollar' },
        { currencyType: 'CHF', currency: 'Swiss Franc' },
        { currencyType: 'CNY', currency: 'Chinese Yuan' },
        { currencyType: 'INR', currency: 'Indian Rupee' },
        { currencyType: 'BDT', currency: 'Bangladeshi Taka' },
    ];

    // Create currencies for hotels
    for (let i = 0; i < hotels.length; i++) {
        const hotel = hotels[i];
        if (!hotel) continue;

        const configIndex = i % currencyConfigs.length;
        const config = currencyConfigs[configIndex];
        if (!config) continue;

        // Check if currency already exists for this hotel
        const existingCurrency = await prisma.currency.findUnique({
            where: { hotelId: hotel.id },
        });

        if (!existingCurrency) {
            await prisma.currency.create({
                data: {
                    hotelId: hotel.id,
                    currencyType: config.currencyType,
                    currency: config.currency,
                },
            });

            console.log(`✅ Created currency: ${config.currencyType} for hotel: ${hotel.id}`);
        } else {
            console.log(`⏭️  Currency already exists for hotel: ${hotel.id}`);
        }
    }

    console.log('✅ Currency seeding completed!');
};
