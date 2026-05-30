import type { TPrisma } from '@db';

export async function getUserPermissions(prisma: TPrisma, userId: string, hotelId: string | null = null) {
    const assignments = await prisma.userRoleAssignment.findMany({
        where: { userId, ...(hotelId ? { hotelId } : {}) },
        include: { role: { include: { permissions: true } } },
    });

    const perms = new Set();
    assignments.forEach((a) => a.role.permissions.forEach((p) => perms.add(p.name)));
    return Array.from(perms);
}
