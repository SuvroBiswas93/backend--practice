import type { UserRole } from '@/generated/prisma/enums';
import { HOTEL_PERMISSIONS } from '@config/permissions';
import type { TPrisma } from '@db';

export async function createHotelWithDefaultRoles({ prisma, ownerId, hotelData }: { prisma: TPrisma; ownerId: string; hotelData: any }) {
    return prisma.$transaction(async (tx) => {
        const hotel = await tx.hotel.create({ data: hotelData });

        const defaultRoles = [
            {
                name: 'HOTEL_ADMIN',
                perms: ['*'],
            },
            {
                name: 'MANAGER',
                perms: [...HOTEL_PERMISSIONS.RESERVATION, ...HOTEL_PERMISSIONS.ROOM, ...HOTEL_PERMISSIONS.STAFF, ...HOTEL_PERMISSIONS.REPORT],
            },
            {
                name: 'RECEPTIONIST',
                perms: [...HOTEL_PERMISSIONS.RESERVATION, ...HOTEL_PERMISSIONS.GUEST, 'room:read'],
            },
        ];

        for (const roleDef of defaultRoles) {
            const linkedPerms = await tx.permission.findMany({
                where: { name: { in: roleDef.perms } },
                select: { id: true },
            });

            await tx.role.create({
                data: {
                    name: roleDef.name as UserRole,
                    hotelId: hotel.id,
                    permissions: { connect: linkedPerms },
                    assignments: {
                        create: { userId: ownerId, hotelId: hotel.id },
                    },
                },
            });
        }

        return hotel;
    });
}
