import { prisma } from '@db';

export async function role() {
    // Insert Roles
    await prisma.role.createMany({
        data: [
            { name: 'SUPER_ADMIN' },
            { name: 'HOTEL_OWNER' },
            { name: 'HOTEL_ADMIN' },
            { name: 'HOTEL_MANAGER' },
            { name: 'HOTEL_RECEPTIONIST' },
            { name: 'HOTEL_WAITER' },
            { name: 'HOTEL_CHEF' },
            { name: 'HOTEL_CASHIER' },
            { name: 'VIEWER' },
        ],
        skipDuplicates: true,
    });

    // Insert Permissions
    await prisma.permission.createMany({
        data: [
            // Role
            { name: 'ROLE_CREATE' },
            { name: 'ROLE_VIEW' },
            { name: 'ROLE_UPDATE' },
            { name: 'ROLE_DELETE' },
            // Permission
            { name: 'PERMISSION_CREATE' },
            { name: 'PERMISSION_VIEW' },
            { name: 'PERMISSION_UPDATE' },
            { name: 'PERMISSION_DELETE' },
            // Hotel
            { name: 'HOTEL_CREATE' },
            { name: 'HOTEL_VIEW' },
            { name: 'HOTEL_UPDATE' },
            { name: 'HOTEL_DELETE' },
            // User
            { name: 'USER_CREATE' },
            { name: 'USER_VIEW' },
            { name: 'USER_UPDATE' },
            { name: 'USER_DELETE' },
            // Staff
            { name: 'STAFF_CREATE' },
            { name: 'STAFF_VIEW' },
            { name: 'STAFF_UPDATE' },
            { name: 'STAFF_DELETE' },
            // Room
            { name: 'ROOM_CREATE' },
            { name: 'ROOM_VIEW' },
            { name: 'ROOM_UPDATE' },
            { name: 'ROOM_DELETE' },
            // Rate Plan
            { name: 'RATE_PLAN_CREATE' },
            { name: 'RATE_PLAN_VIEW' },
            { name: 'RATE_PLAN_UPDATE' },
            { name: 'RATE_PLAN_DELETE' },
            // Reservation
            { name: 'RESERVATION_CREATE' },
            { name: 'RESERVATION_VIEW' },
            { name: 'RESERVATION_UPDATE' },
            { name: 'RESERVATION_DELETE' },
            // Payment
            { name: 'PAYMENT_CREATE' },
            { name: 'PAYMENT_VIEW' },
            { name: 'PAYMENT_UPDATE' },
            { name: 'PAYMENT_DELETE' },
            // Guest
            { name: 'GUEST_CREATE' },
            { name: 'GUEST_VIEW' },
            { name: 'GUEST_UPDATE' },
            { name: 'GUEST_DELETE' },
            // Invoice
            { name: 'INVOICE_CREATE' },
            { name: 'INVOICE_VIEW' },
            { name: 'INVOICE_UPDATE' },
            { name: 'INVOICE_DELETE' },
            // Report
            { name: 'REPORT_CREATE' },
            { name: 'REPORT_VIEW' },
            { name: 'REPORT_UPDATE' },
            { name: 'REPORT_DELETE' },
            // Setting
            { name: 'SETTING_CREATE' },
            { name: 'SETTING_VIEW' },
            { name: 'SETTING_UPDATE' },
            { name: 'SETTING_DELETE' },
        ],
        skipDuplicates: true,
    });
}
