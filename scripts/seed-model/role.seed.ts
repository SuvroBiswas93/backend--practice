import { UserRole } from '@/generated/prisma/enums';
import { prisma } from '@db';

export async function role() {
    // Insert Roles
    await prisma.role.createMany({
        data: [
            { roleName: 'SUPER_ADMIN' },
            { roleName: 'HOTEL_OWNER' },
            { roleName: 'HOTEL_ADMIN' },
            { roleName: 'HOTEL_MANAGER' },
            { roleName: 'HOTEL_RECEPTIONIST' },
            { roleName: 'HOTEL_WAITER' },
            { roleName: 'HOTEL_CHEF' },
            { roleName: 'HOTEL_CASHIER' },
            { roleName: 'VIEWER' },
        ],
        skipDuplicates: true,
    });

    // Insert Permissions
    await prisma.permission.createMany({
        data: [
            { name: 'MANAGE_ROOMS' },
            { name: 'VIEW_BOOKINGS' },
            { name: 'MANAGE_STAFF' },
            { name: 'HANDLE_PAYMENTS' },
            { name: 'VIEW_REPORTS' },
            { name: 'MANAGE_SETTINGS' },
            { name: 'MANAGE_HOTEL' },
            { name: 'MANAGE_USERS' },
            { name: 'MANAGE_PERMISSIONS' },
            { name: 'MANAGE_ROLES' },
            { name: 'MANAGE_TAXES' },
        ],
        skipDuplicates: true,
    });

    // Assign Permissions to Roles (many-to-many)
    const ownerRole = await prisma.role.findFirst({
        where: { roleName: UserRole.HOTEL_OWNER },
    });
    const adminRole = await prisma.role.findFirst({
        where: { roleName: UserRole.HOTEL_ADMIN },
    });
    const staffRole = await prisma.role.findFirst({
        where: { roleName: UserRole.HOTEL_RECEPTIONIST },
    });

    const manageRooms = await prisma.permission.findUnique({
        where: { name: 'MANAGE_ROOMS' },
    });
    const viewBookings = await prisma.permission.findUnique({
        where: { name: 'VIEW_BOOKINGS' },
    });

    if (ownerRole && manageRooms) {
        await prisma.role.update({
            where: { id: ownerRole.id },
            data: { permissions: { connect: { id: manageRooms.id } } },
        });
    }

    if (adminRole && viewBookings) {
        await prisma.role.update({
            where: { id: adminRole.id },
            data: { permissions: { connect: { id: viewBookings.id } } },
        });
    }

    if (staffRole && viewBookings) {
        await prisma.role.update({
            where: { id: staffRole.id },
            data: { permissions: { connect: { id: viewBookings.id } } },
        });
    }
}
