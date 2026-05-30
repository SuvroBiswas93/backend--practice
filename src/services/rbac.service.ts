import type { TPrisma } from '@db';

export async function getUserPermissions(prisma: TPrisma, userId: string, hotelId?: string | null): Promise<string[]> {
    const assignments = await prisma.userRoleAssignment.findMany({
        where: {
            userId,
            ...(hotelId ? { OR: [{ hotelId }, { hotelId: null }] } : {}),
        },
        include: { role: { include: { permissions: true } } },
    });

    const perms = new Set<string>();
    for (const assignment of assignments) {
        for (const permission of assignment.role.permissions) {
            perms.add(permission.name);
        }
    }
    return Array.from(perms);
}
