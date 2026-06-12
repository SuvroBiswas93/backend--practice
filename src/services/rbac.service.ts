import { redis } from '@/app/config';
import type { TPrisma } from '@db';

const CACHE_TTL_SECONDS = 900;

export async function getUserPermissions(prisma: TPrisma, userId: string, hotelId?: string | null): Promise<string[]> {
    const cacheKey = `perms:${userId}:${hotelId || 'global'}`;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            return JSON.parse(cached) as string[];
        }
    } catch (err) {
        console.warn('[RBAC] Redis GET failed, falling back to DB:', err);
    }

    const where: any = { userId };
    if (hotelId) {
        where.OR = [{ hotelId }, { hotelId: null }];
    }

    const assignments = await prisma.roleAssignment.findMany({
        where,
        include: { role: { include: { permissions: true } } },
    });

    const perms = new Set<string>();
    for (const assignment of assignments) {
        if (assignment.role && assignment.role.permissions) {
            for (const permission of assignment.role.permissions) {
                perms.add(permission.name);
            }
        }
    }
    console.log('🚀 ~ getUserPermissions ~ perms:', perms);
    const result = Array.from(perms);

    try {
        await redis.set(cacheKey, JSON.stringify(result), 'EX', CACHE_TTL_SECONDS);
    } catch (err) {
        console.warn('[RBAC] Redis SET failed, skipping cache:', err);
    }

    return result;
}
