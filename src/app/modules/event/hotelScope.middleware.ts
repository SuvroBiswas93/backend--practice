import { prisma } from '@db';
import { AppError, asyncHandler } from '@utils';
import type { NextFunction, Request, Response } from 'express';

/**
 * Middleware that extracts hotelId from request (params, body, or query),
 * validates the authenticated user has access to that hotel via StaffMember or RoleAssignment,
 * and attaches the validated hotelId to the request.
 *
 * This prevents Hotel A's user from managing Hotel B's resources.
 */
export const requireHotelScope = asyncHandler(async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const userId = req.user?.id;
    if (!userId) {
        return next(new AppError(401, 'Authentication required'));
    }

    const rawHotelId = (req.params.hotelId as string)
        ?? (req.body as Record<string, unknown>)?.hotelId as string
        ?? (req.query as Record<string, unknown>)?.hotelId as string;

    if (!rawHotelId || typeof rawHotelId !== 'string') {
        return next(new AppError(400, 'Hotel ID is required'));
    }

    const staffMember = await prisma.staffMember.findUnique({
        where: { hotelId_userId: { hotelId: rawHotelId, userId } },
        select: { id: true, isActive: true },
    });

    if (staffMember && staffMember.isActive) {
        (req as any).hotelId = rawHotelId;
        return next();
    }

    const roleAssignment = await prisma.roleAssignment.findFirst({
        where: { userId, hotelId: rawHotelId },
        select: { id: true },
    });

    if (roleAssignment) {
        (req as any).hotelId = rawHotelId;
        return next();
    }

    return next(new AppError(403, 'Access denied: you do not have access to this hotel'));
});
