import type { PrismaClient } from '../../src/generated/prisma/client';
import { DEMO_RATE_PLANS } from './demo-rooms';

type PrismaLike = Pick<PrismaClient, 'ratePlan' | 'room'>;

export const seedRoomRatePlans = async (prisma: PrismaLike, roomTypeId: string): Promise<number> => {
    let count = 0;

    for (const template of DEMO_RATE_PLANS) {
        const existing = await prisma.ratePlan.findFirst({
            where: { roomTypeId, name: template.name },
        });

        if (!existing) {
            await prisma.ratePlan.create({
                data: {
                    roomTypeId,
                    name: template.name,
                    description: template.description,
                    priceFactor: template.priceFactor,
                    isActive: true,
                },
            });
        }

        count += 1;
    }

    return count;
};
