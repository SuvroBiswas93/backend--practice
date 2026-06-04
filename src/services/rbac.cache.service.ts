import { redis } from '@utils/redis';

export async function invalidateUserPermissionsCache(userId: string): Promise<void> {
    try {
        const keys = await redis.keys(`perms:${userId}:*`);
        if (keys.length > 0) {
            await redis.del(keys);
        }
    } catch (err) {
        console.error('[RBAC Cache] Invalidating cache failed:', err);
    }
}
