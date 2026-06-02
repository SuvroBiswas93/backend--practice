import type { TPrisma } from '@db';

export async function assignRoleToUser(prisma: TPrisma, { userId, roleId, hotelId }: any) {
    return prisma.userRoleAssignment.create({
        data: { userId, roleId, hotelId },
    });
}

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
