import { prisma } from '@db';
import { AppError, asyncHandler } from '@utils';
import type { NextFunction, Request, Response } from 'express';

export const enforceHotelScope = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
    const targetHotelId = (req.params.hotelId || req.body?.hotelId || req.query?.hotelId) as string | undefined;

    if (!targetHotelId) {
        return next(new AppError(400, 'Hotel ID is required in params/body/query'));
    }

    const user = req.user;
    if (!user) return next(new AppError(401, 'Authentication required'));

    const isSuperAdmin = user.role.name === 'SUPER_ADMIN' || user.role.permissions.includes('*');
    if (isSuperAdmin) {
        req.contextHotelId = targetHotelId;
        return next();
    }

    const assignment = await prisma.roleAssignment.findFirst({
        where: {
            userId: user.id,
            hotelId: targetHotelId,
        },
    });

    if (!assignment) {
        return next(new AppError(403, `Access denied. You are not assigned to hotel: ${targetHotelId}`));
    }

    req.contextHotelId = targetHotelId;
    next();
});
