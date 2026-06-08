import { UserRole } from '@/generated/prisma/enums';
import { GLOBAL_PERMISSIONS, HOTEL_PERMISSIONS } from '@config/permissions';
import { prisma } from '@db';

export const defaultUserRole = async () => {
    const userRole = UserRole.VIEWER;
    await prisma.role.upsert({
        where: { id: userRole },
        update: {},
        create: { name: userRole, permissions: { connect: HOTEL_PERMISSIONS.VIEWER.map((permission) => ({ name: permission })) } },
    });
    console.log('✅ Default User Role seeded successfully');
};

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
    ];

    for (const name of roles) {
        await prisma.role.upsert({
            where: { id: name },
            update: {},
            create: { name, hotelId },
        });
    }

    for (const perms of Object.entries(HOTEL_PERMISSIONS)) {
        for (const name of perms) {
            await prisma.permission.upsert({
                where: { name },
                update: {},
                create: { name },
            });
        }
        await prisma.role.upsert({
            where: { id: name },
            update: { permissions: { connect: perms.map((permission) => ({ name: permission })) } },
            create: { name, hotelId, permissions: { connect: perms.map((permission) => ({ name: permission })) } },
        });
    }

    console.log('✅ Hotel specific roles seeded successfully');
}

// role seed permissions
export async function seedAuthPermissions() {
    for (const name of GLOBAL_PERMISSIONS) {
        await prisma.permission.upsert({
            where: { name },
            update: {},
            create: { name },
        });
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
