import type { UserRole } from '@/generated/prisma/enums';
import { HOTEL_PERMISSIONS } from '@config/permissions';
import type { TPrisma } from '@db';

export async function createHotelWithDefaultRoles(prisma: TPrisma, ownerId: string, hotelData: any) {
    return prisma.$transaction(async (tx) => {
        const hotel = await tx.hotel.create({ data: hotelData });

        const defaultRoles = [
            {
                name: 'HOTEL_ADMIN',
                perms: ['*'],
            },
            {
                name: 'MANAGER',
                perms: [
                    ...HOTEL_PERMISSIONS.RESERVATION,
                    ...HOTEL_PERMISSIONS.ROOM,
                    ...HOTEL_PERMISSIONS.STAFF,
                    ...HOTEL_PERMISSIONS.REPORT,
                    ...HOTEL_PERMISSIONS.EVENT,
                    ...HOTEL_PERMISSIONS.EVENT_HALL,
                    ...HOTEL_PERMISSIONS.EVENT_HALL_AVAILABILITY,
                    ...HOTEL_PERMISSIONS.EVENT_HALL_EVENT_TYPE,
                    ...HOTEL_PERMISSIONS.EVENT_HALL_FACILITY,
                    ...HOTEL_PERMISSIONS.EVENT_HALL_IMAGE,
                    ...HOTEL_PERMISSIONS.EVENT_HALL_PRICING,
                    ...HOTEL_PERMISSIONS.EVENT_BOOKING,
                    ...HOTEL_PERMISSIONS.EVENT_STATUS,
                    ...HOTEL_PERMISSIONS.EVENT_TYPE,
                    ...HOTEL_PERMISSIONS.EVENT_GALLERY,
                ],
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
