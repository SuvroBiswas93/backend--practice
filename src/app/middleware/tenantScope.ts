import { prisma } from '@db';
import { AppError, asyncHandler } from '@utils';
import type { NextFunction, Request, Response } from 'express';

async function resolveHotelId(req: Request): Promise<string | null> {
    // 1. Direct hotelId in request
    const directHotelId = req.params?.hotelId || req.body?.hotelId || req.query?.hotelId;
    if (directHotelId && typeof directHotelId === 'string') {
        return directHotelId;
    }

    const path = req.originalUrl || req.url;

    // 2. Resolve from req.params.id (usually the primary key in resource routes)
    const id = req.params?.id;
    if (id && typeof id === 'string') {
        if (path.includes('/room-types')) {
            const entity = await prisma.roomType.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/availabilities')) {
            const entity = await prisma.roomAvailability.findUnique({
                where: { id },
                select: { room: { select: { roomType: { select: { hotelId: true } } } } },
            });
            if (entity?.room?.roomType) return entity.room.roomType.hotelId;
        }

        if (path.includes('/rooms') || path.includes('/room/')) {
            const entity = await prisma.room.findUnique({
                where: { id },
                select: { roomType: { select: { hotelId: true } } },
            });
            if (entity?.roomType) return entity.roomType.hotelId;
        }

        if (path.includes('/halls') || path.includes('/hall-')) {
            const entity = await prisma.eventHall.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;

            const availability = await prisma.eventHallAvailability.findUnique({
                where: { id },
                select: { hall: { select: { hotelId: true } } },
            });
            if (availability?.hall) return availability.hall.hotelId;

            const pricing = await prisma.eventHallPricing.findUnique({
                where: { id },
                select: { hall: { select: { hotelId: true } } },
            });
            if (pricing?.hall) return pricing.hall.hotelId;
        }

        if (path.includes('/bookings')) {
            const entity = await prisma.eventBooking.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/types')) {
            const entity = await prisma.eventType.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/status')) {
            const entity = await prisma.eventStatus.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/events')) {
            const entity = await prisma.event.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        // --- Restaurant module (must come before generic /reservations) ---
        if (path.includes('/restaurants/tables')) {
            const entity = await prisma.diningTable.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/restaurants/categories')) {
            const entity = await prisma.menuCategory.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/restaurants/menu-items')) {
            const entity = await prisma.menuItem.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/restaurants/orders')) {
            const entity = await prisma.restaurantOrder.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/restaurants/reservations')) {
            const entity = await prisma.tableReservation.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/restaurants/billing/invoices')) {
            const entity = await prisma.restaurantInvoice.findUnique({
                where: { id },
                select: { order: { select: { hotelId: true } } },
            });
            if (entity?.order) return entity.order.hotelId;
        }

        if (path.includes('/restaurants/billing/payments')) {
            const entity = await prisma.restaurantPayment.findUnique({
                where: { id },
                select: { invoice: { include: { order: { select: { hotelId: true } } } } },
            });
            if (entity?.invoice?.order) return entity.invoice.order.hotelId;
        }

        // --- Hotel reservations (after restaurant patterns) ---
        if (path.includes('/reservations')) {
            const entity = await prisma.reservation.findUnique({
                where: { id },
                select: {
                    reservationRooms: {
                        take: 1,
                        select: {
                            room: {
                                select: {
                                    roomType: {
                                        select: { hotelId: true },
                                    },
                                },
                            },
                        },
                    },
                },
            });
            const firstRoom = entity?.reservationRooms?.[0]?.room;
            if (firstRoom?.roomType) return firstRoom.roomType.hotelId;
        }

        if (path.includes('/facilities')) {
            const entity = await prisma.facility.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/guests')) {
            const entity = await prisma.guest.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }

        if (path.includes('/roles')) {
            const entity = await prisma.role.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity?.hotelId) return entity.hotelId;
        }

        if (path.includes('/assignments')) {
            const entity = await prisma.roleAssignment.findUnique({
                where: { id },
                select: { hotelId: true },
            });
            if (entity?.hotelId) return entity.hotelId;
        }

        if (path.includes('/hotels')) {
            return id;
        }
    }

    // 3. Resolve from parameters/body/query referencing other entities
    const roomTypeId = req.params?.roomTypeId || req.body?.roomTypeId || req.query?.roomTypeId;
    if (roomTypeId && typeof roomTypeId === 'string') {
        const entity = await prisma.roomType.findUnique({
            where: { id: roomTypeId },
            select: { hotelId: true },
        });
        if (entity) return entity.hotelId;
    }

    const roomId = req.params?.roomId || req.body?.roomId || req.query?.roomId;
    if (roomId && typeof roomId === 'string') {
        const entity = await prisma.room.findUnique({
            where: { id: roomId },
            select: { roomType: { select: { hotelId: true } } },
        });
        if (entity?.roomType) return entity.roomType.hotelId;
    }

    const eventId = req.params?.eventId || req.body?.eventId || req.query?.eventId;
    if (eventId && typeof eventId === 'string') {
        const entity = await prisma.event.findUnique({
            where: { id: eventId },
            select: { hotelId: true },
        });
        if (entity) return entity.hotelId;
    }

    const hallId = req.params?.hallId || req.body?.hallId || req.query?.hallId;
    if (hallId && typeof hallId === 'string') {
        const entity = await prisma.eventHall.findUnique({
            where: { id: hallId },
            select: { hotelId: true },
        });
        if (entity) return entity.hotelId;
    }

    const reservationId = req.params?.reservationId || req.body?.reservationId || req.query?.reservationId;
    if (reservationId && typeof reservationId === 'string') {
        const entity = await prisma.reservation.findUnique({
            where: { id: reservationId },
            select: {
                reservationRooms: {
                    take: 1,
                    select: {
                        room: {
                            select: {
                                roomType: {
                                    select: { hotelId: true },
                                },
                            },
                        },
                    },
                },
            },
        });
        const firstRoom = entity?.reservationRooms?.[0]?.room;
        if (firstRoom?.roomType) return firstRoom.roomType.hotelId;
    }

    const tableId = req.params?.tableId || req.body?.tableId || req.query?.tableId;
    if (tableId && typeof tableId === 'string') {
        if (path.includes('/restaurants/tables') || path.includes('/restaurants/reservations')) {
            const entity = await prisma.diningTable.findUnique({
                where: { id: tableId },
                select: { hotelId: true },
            });
            if (entity) return entity.hotelId;
        }
    }

    return null;
}

export const enforceHotelScope = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) return next(new AppError(401, 'Authentication required'));

    // 1. Bypass and attach context for SUPER_ADMIN
    if (user.role?.name === 'SUPER_ADMIN') {
        let hotelId = await resolveHotelId(req);

        if (!hotelId) {
            const assignment = await prisma.roleAssignment.findFirst({
                where: { userId: user.id },
                select: { hotelId: true },
            });
            hotelId = assignment?.hotelId || null;
        }

        if (hotelId) {
            req.contextHotelId = hotelId;
        }
        return next();
    }

    // 2. Resolve hotelId from request
    let hotelId = await resolveHotelId(req);
    console.log('🚀 ~ hotelId:', hotelId);

    // 3. Fall back to user's first assigned hotel if not resolved
    if (!hotelId) {
        const assignment = await prisma.roleAssignment.findFirst({
            where: { userId: user.id },
            select: { hotelId: true },
        });
        hotelId = assignment?.hotelId || null;
    }

    if (!hotelId) {
        return next(new AppError(400, 'Hotel ID is required but could not be resolved'));
    }

    // 4. Validate user assignment for the resolved hotelId
    const assignment = await prisma.roleAssignment.findFirst({
        where: { userId: user.id, hotelId },
    });

    if (!assignment) {
        return next(new AppError(403, 'You do not have access to this hotel'));
    }

    // 5. Attach context
    req.contextHotelId = hotelId;
    next();
});
