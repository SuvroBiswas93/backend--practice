import { UserRole } from '@/generated/prisma/enums';
import { GLOBAL_PERMISSIONS, HOTEL_PERMISSIONS } from '@config/permissions';
import { prisma } from '@db';

// role seed hotel spaceific

export async function seedHotelAuthRoles(hotelId: string) {
    const roles = [
        UserRole.HOTEL_OWNER,
        UserRole.HOTEL_ADMIN,
        UserRole.HOTEL_MANAGER,
        UserRole.HOTEL_RECEPTIONIST,
        UserRole.HOTEL_WAITER,
        UserRole.HOTEL_CHEF,
        UserRole.HOTEL_CASHIER,
        UserRole.VIEWER,
    ];

    for (const name of roles) {
        await prisma.role.upsert({
            where: { id: name },
            update: {},
            create: { name, hotelId },
        });
    }

    console.log('✅ Roles seeded successfully');
}

export async function seedAuthPermissions() {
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
        where: { id: UserRole.SUPER_ADMIN },
        update: {},
        create: {
            name: UserRole.SUPER_ADMIN,
            permissions: {
                connect: [{ name: '*' }],
            },
        },
    });

    console.log('✅ Permissions & Super Admin seeded successfully');
}
