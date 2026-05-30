import { getUserPermissions } from '@/services/rbac.service';
import { prisma } from '@db';
import { AppError, asyncHandler, hasPermission } from '@utils';
import type { NextFunction, Request, Response } from 'express';

export const requirePermission = (permission: string) => {
    return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
        const userId = req.user?.id;
        const rawHotelId = req.params.hotelId ?? req.body?.hotelId ?? req.query.hotelId;
        const hotelId = typeof rawHotelId === 'string' ? rawHotelId : undefined;

        if (!userId) return next(new AppError(401, 'Authentication required'));

        const perms = await getUserPermissions(prisma, userId, hotelId);

        if (!hasPermission(perms, permission)) return next(new AppError(403, `Access denied. Required: ${permission}`));
        next();
    });
};

export function authorize(...roles: string[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) return next(new AppError(401, 'Authentication required'));

        const userRoles = [req.user.role.name, req.user.role.id].filter(Boolean);

        if (!userRoles.some((role) => roles.includes(role!))) return next(new AppError(403, 'Forbidden: Insufficient permissions'));
        next();
    };
}
// ব্যবহার: router.get('/api/hotels/:hotelId/reports', requirePermission('VIEW_REPORTS'), controller);
