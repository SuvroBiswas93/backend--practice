// prisma/seed.ts
import { UserRole } from '@/generated/prisma/enums';
import { GLOBAL_PERMISSIONS, HOTEL_PERMISSIONS } from '@config/permissions';
import { prisma } from '@db';

export async function seedPermissions() {
    console.log('🌱 Seeding permissions...');

    for (const name of GLOBAL_PERMISSIONS) {
        await prisma.permission.upsert({
            where: { name },
            update: {},
            create: { name },
        });
    }
    for (const perms of Object.values(HOTEL_PERMISSIONS)) {
        for (const name of perms) {
            await prisma.permission.upsert({
                where: { name },
                update: {},
                create: { name },
            });
        }
    }

    await prisma.permission.upsert({
        where: { name: '*' },
        update: {},
        create: { name: '*' },
    });

    await prisma.role.upsert({
        where: { name: UserRole.SUPER_ADMIN },
        update: {},
        create: {
            name: UserRole.SUPER_ADMIN,
            hotelId: null,
            permissions: {
                connect: [{ name: '*' }],
            },
        },
    });

    console.log('✅ Permissions & Super Admin seeded successfully');
}
