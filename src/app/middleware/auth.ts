import { getUserPermissions } from '@/services/rbac.service';
import { prisma } from '@db';
import { AppError, asyncHandler, hasPermission } from '@utils';
import type { NextFunction, Request, Response } from 'express';

export const requirePermission = (permission: string) => {
    return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
        const userId = req.user?.id;
        if (!userId) return next(new AppError(401, 'Authentication required'));

        const rawHotelId = req.params.hotelId ?? req.body?.hotelId ?? req.query.hotelId;
        const hotelId = typeof rawHotelId === 'string' ? rawHotelId : undefined;

        const perms = await getUserPermissions(prisma, userId, hotelId);
        if (!hasPermission(perms, permission)) {
            return next(new AppError(403, `Access denied. Required: ${permission}`));
        }
        const isSuperAdmin = perms.includes('*');

        if (hotelId) {
            req.contextHotelId = hotelId;

            if (!isSuperAdmin) {
                const assignment = await prisma.roleAssignment.findFirst({
                    where: { userId, hotelId },
                });

                if (!assignment) {
                    return next(new AppError(403, 'Data isolation violation: You do not belong to this hotel.'));
                }
            }
        } else {
            if (!isSuperAdmin) {
                return next(new AppError(403, 'Global access denied. Hotel ID is missing or insufficient privileges.'));
            }
            req.contextHotelId = undefined;
        }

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
