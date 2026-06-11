import { GLOBAL_PERMISSIONS, HOTEL_PERMISSIONS, HOTEL_OWNER_PERMISSIONS } from '@config';
import { prisma } from '@db';

export async function seedPermissions() {
    const allPermissionNames = [...new Set([...GLOBAL_PERMISSIONS, ...Object.values(HOTEL_PERMISSIONS).flat(), ...HOTEL_OWNER_PERMISSIONS, '*'])];

    for (const name of allPermissionNames) {
        await prisma.permission.upsert({
            where: { name },
            update: {},
            create: { name },
        });
    }

    console.log(`✅ ${allPermissionNames.length} permissions seeded`);
}
