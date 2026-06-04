import { prisma } from '../src/lib/prisma';
import { seedAuthPermissions } from './seed-model/auth.seed';
import superAdmin from './seed-model/super-admin';
import { users } from './seed-model/user.seed';

const main = async () => {
    console.log('🌱 Starting database seeding with modular seeds...');

    // 0.1 seed roles and permissions
    await seedAuthPermissions();

    // 0.2 seed super admin
    await superAdmin();

    // 1. seed hotel owner, admin and staff users
    await users();

    console.log('✅ Seed completed successfully!');
};

main()
    .catch((error) => {
        console.error('Seed failed:', error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
