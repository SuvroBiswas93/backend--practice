import { prisma } from '../src/lib/prisma';
import { role } from './seed-model/role.seed';
import { users } from './seed-model/user.seed';

const main = async () => {
    console.log('🌱 Starting database seeding with modular seeds...');

    // 0. seed roles and permissions
    await role();

    // 1. Seed Users
    const { owner, admin, staffUsers } = await users();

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
