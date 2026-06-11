import { prisma } from '@db';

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

export const seedCurrencies = async () => {
    console.log('  └─ Seeding Currencies...');

    const hotels = await prisma.hotel.findMany({
        take: 10,
        select: { id: true },
    });

    if (hotels.length === 0) {
        console.log('  ⚠️  No hotels found. Skipping currency seed.');
        return;
    }

    for (let i = 0; i < hotels.length; i++) {
        const hotel = hotels[i];
        if (!hotel) continue;

        const configIndex = i % currencyConfigs.length;
        const config = currencyConfigs[configIndex];
        if (!config) continue;

        const existing = await prisma.currency.findFirst({
            where: {
                currencyType: config.currencyType,
                hotelId: { some: { id: hotel.id } },
            },
        });

        if (!existing) {
            await prisma.currency.create({
                data: {
                    currencyType: config.currencyType,
                    currency: config.currency,
                    hotelId: { connect: { id: hotel.id } },
                },
            });
            console.log(`  ├─ Created ${config.currencyType} for hotel ${hotel.id}`);
        }
    }

    console.log('  ├─ Currency seeding completed');
};
