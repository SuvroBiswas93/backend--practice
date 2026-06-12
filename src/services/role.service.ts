import type { TPrisma } from '@db';
import { invalidateUserPermissionsCache } from './rbac.cache.service';

export async function createRoleWithPermissions(prisma: TPrisma, { name, permissionNames }: any) {
    return prisma.$transaction(async (tx) => {
        const role = await tx.role.create({ data: { name } });

        const perms = await tx.permission.findMany({ where: { name: { in: permissionNames } } });

        await tx.role.update({
            where: { id: role.id },
            data: { permissions: { connect: perms.map((p) => ({ id: p.id })) } },
        });

        return role;
    });
}

export async function assignRoleToUser(prisma: any, userId: string, roleId: string, hotelId: string) {
    const assignment = await prisma.roleAssignment.create({
        data: { userId, roleId, hotelId },
    });

    await invalidateUserPermissionsCache(userId);

    return assignment;
}

export async function revokeRoleFromUser(prisma: any, userId: string, roleId: string) {
    await prisma.userRoleAssignment.deleteMany({
        where: { userId, roleId },
    });

    await invalidateUserPermissionsCache(userId);
}
