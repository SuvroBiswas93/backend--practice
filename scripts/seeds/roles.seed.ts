import { HOTEL_OWNER_PERMISSIONS, HOTEL_PERMISSIONS } from '@config';
import { prisma } from '@db';
import { UserRole } from '../../src/generated/prisma/enums';

const ROLE_PERMISSIONS: Record<string, readonly string[]> = {
    [UserRole.SUPER_ADMIN]: ['*'],
    [UserRole.HOTEL_OWNER]: HOTEL_OWNER_PERMISSIONS,
    [UserRole.HOTEL_ADMIN]: [
        ...HOTEL_PERMISSIONS.RESERVATION,
        ...HOTEL_PERMISSIONS.ROOM,
        ...HOTEL_PERMISSIONS.GUEST,
        ...HOTEL_PERMISSIONS.REPORT,
        'staff:read',
        'staff:shift:manage',
        'role:read',
        'permission:read',
        ...HOTEL_PERMISSIONS.EVENT,
    ],
    [UserRole.HOTEL_MANAGER]: [
        'reservation:create',
        'reservation:read',
        'reservation:update',
        'reservation:checkin',
        'reservation:checkout',
        'room:read',
        'room:status:update',
        'guest:read',
        'report:read',
        'report:occupancy:read',
        'staff:read',
        ...HOTEL_PERMISSIONS.EVENT,
    ],
    [UserRole.HOTEL_RECEPTIONIST]: [
        'reservation:create',
        'reservation:read',
        'reservation:update',
        'reservation:checkin',
        'reservation:checkout',
        'room:read',
        'room:status:update',
        'guest:read',
        'guest:update',
        'event:read',
    ],
    [UserRole.HOTEL_WAITER]: ['reservation:read', 'room:read', 'guest:read'],
    [UserRole.HOTEL_CASHIER]: ['reservation:read', 'guest:read', 'report:finance:read'],
    [UserRole.VIEWER]: HOTEL_PERMISSIONS.VIEWER,
};

export async function seedGlobalRoles() {
    const globalRoles = [UserRole.SUPER_ADMIN, UserRole.VIEWER];

    for (const roleName of globalRoles) {
        const existing = await prisma.role.findFirst({
            where: { name: roleName, hotelId: null },
        });

        if (existing) continue;

        const permNames = ROLE_PERMISSIONS[roleName];
        const perms = await prisma.permission.findMany({
            where: { name: { in: permNames as string[] } },
        });

        await prisma.role.create({
            data: {
                name: roleName,
                permissions: {
                    connect: perms.map((p) => ({ id: p.id })),
                },
            },
        });
    }

    console.log('✅ Global roles (SUPER_ADMIN, VIEWER) seeded with permissions');
}

export async function seedHotelRoles(hotelId: string) {
    const hotelRoleNames = [UserRole.HOTEL_OWNER, UserRole.HOTEL_ADMIN, UserRole.HOTEL_MANAGER, UserRole.HOTEL_RECEPTIONIST, UserRole.HOTEL_WAITER, UserRole.HOTEL_CASHIER];

    for (const roleName of hotelRoleNames) {
        const existing = await prisma.role.findFirst({
            where: { name: roleName, hotelId },
        });

        if (existing) continue;

        const permNames = ROLE_PERMISSIONS[roleName];
        const perms = await prisma.permission.findMany({
            where: { name: { in: permNames as string[] } },
        });

        await prisma.role.create({
            data: {
                name: roleName,
                hotelId,
                permissions: {
                    connect: perms.map((p) => ({ id: p.id })),
                },
            },
        });
    }

    console.log(`  ✅ Hotel roles seeded with permissions for hotel ${hotelId}`);
}
