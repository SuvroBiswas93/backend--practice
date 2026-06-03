import { prisma } from '@db';
import { UserRole } from '@/generated/prisma/enums';

export async function seedRoles() {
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
            where: { name },
            update: {},
            create: { name },
        });
    }

    console.log('✅ Roles seeded successfully');
}
