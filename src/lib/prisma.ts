import { Prisma, PrismaClient } from '@/generated/prisma/client';
import { env } from '@config/env.config.js';
import { PrismaPg } from '@prisma/adapter-pg';

if (!env || !env.DATABASE_URL) {
    throw new Error('❌ DATABASE_URL is not defined in environment variables');
}

declare global {
    var prisma: PrismaClient | undefined;
}

let prismaClient: PrismaClient;

if (process.env.NODE_ENV === 'production') {
    const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
    prismaClient = new PrismaClient({ adapter });
} else {
    if (!global.prisma) {
        const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
        global.prisma = new PrismaClient({ adapter });
    }
    prismaClient = global.prisma;
}

export const prisma = prismaClient;
export type TPrisma = PrismaClient;
export default Prisma;
