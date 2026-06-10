import { env, logger } from '@config';
import Redis from 'ioredis';

export const redis = new Redis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
    maxRetriesPerRequest: 3,
    enableOfflineQueue: false,
    enableReadyCheck: true,
});

redis.on('error', (err) => logger.error('[Redis] Connection error:', err));
redis.on('connect', () => logger.info('[Redis] Connected successfully'));
