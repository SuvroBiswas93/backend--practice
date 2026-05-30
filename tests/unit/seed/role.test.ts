import { prisma } from '@db';

const roles = [
    { name: 'SUPER_ADMIN' },
    { name: 'HOTEL_OWNER' },
    { name: 'HOTEL_ADMIN' },
    { name: 'HOTEL_MANAGER' },
    { name: 'HOTEL_RECEPTIONIST' },
    { name: 'HOTEL_WAITER' },
    { name: 'HOTEL_CHEF' },
    { name: 'HOTEL_CASHIER' },
    { name: 'VIEWER' },
];

const permissions = [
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
];

const main = async () => {
    await prisma.role.createMany({ data: roles, skipDuplicates: true });
    await prisma.permission.createMany({ data: permissions, skipDuplicates: true });

    const role = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
    if (role) {
        await prisma.permission.createMany({
            data: [
                { name: 'ROLE_CREATE' },
                { name: 'ROLE_VIEW' },
                { name: 'ROLE_UPDATE' },
                { name: 'ROLE_DELETE' },
                { name: 'PERMISSION_CREATE' },
                { name: 'PERMISSION_VIEW' },
                { name: 'PERMISSION_UPDATE' },
                { name: 'PERMISSION_DELETE' },
                { name: 'HOTEL_CREATE' },
                { name: 'HOTEL_VIEW' },
                { name: 'HOTEL_UPDATE' },
                { name: 'HOTEL_DELETE' },
                { name: 'USER_CREATE' },
                { name: 'USER_VIEW' },
                { name: 'USER_UPDATE' },
                { name: 'USER_DELETE' },
                { name: 'STAFF_CREATE' },
                { name: 'STAFF_VIEW' },
                { name: 'STAFF_UPDATE' },
                { name: 'STAFF_DELETE' },
                { name: 'ROOM_CREATE' },
                { name: 'ROOM_VIEW' },
                { name: 'ROOM_UPDATE' },
                { name: 'ROOM_DELETE' },
                { name: 'RATE_PLAN_CREATE' },
                { name: 'RATE_PLAN_VIEW' },
                { name: 'RATE_PLAN_UPDATE' },
                { name: 'RATE_PLAN_DELETE' },
                { name: 'RESERVATION_CREATE' },
                { name: 'RESERVATION_VIEW' },
                { name: 'RESERVATION_UPDATE' },
                { name: 'RESERVATION_DELETE' },
                { name: 'PAYMENT_CREATE' },
                { name: 'PAYMENT_VIEW' },
                { name: 'PAYMENT_UPDATE' },
                { name: 'PAYMENT_DELETE' },
                { name: 'GUEST_CREATE' },
                { name: 'GUEST_VIEW' },
                { name: 'GUEST_UPDATE' },
                { name: 'GUEST_DELETE' },
            ],
            skipDuplicates: true,
        });
    }
};

main()
    .then(() => console.log('Roles and permissions seeded successfully'))
    .catch((error) => console.log(error));
