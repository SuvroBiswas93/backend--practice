import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import z from 'zod';
import { defineAbilityFor, type DynamicPermission } from '@/ability/ability.factory';
import { env } from '@/app/config/env.config';
import { prisma } from '@/lib/prisma';

interface JwtPayload {
    sub: string;
    email: string;
    role: string;
    roleId?: string;
    hotelId?: string;
    planTier?: string;
    iat: number;
    exp: number;
}

const jwtSchema = z.object({
    sub: z.string(),
    email: z.string(),
    role: z.string(),
    roleId: z.string().optional(),
    hotelId: z.string().optional(),
    planTier: z.string().optional(),
    iat: z.number(),
    exp: z.number(),
});

const uuidLike = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function loadRolePermissions(roleId?: string): Promise<DynamicPermission[]> {
    if (!roleId) return [];

    const role = await prisma.role.findFirst({
        where: {
            id: roleId,
            isActive: true,
        },
        select: {
            permissions: {
                select: {
                    action: true,
                    subject: true,
                    scope: true,
                    conditions: true,
                    inverted: true,
                },
            },
        },
    });

    return role?.permissions ?? [];
}

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader?.replace('Bearer ', '') || req.cookies?.accessToken;

        if (!token) {
            res.status(401).json({ error: 'No token provided' });
            return;
        }

        const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
        const payload = jwtSchema.parse(decoded);
        const roleId = payload.roleId ?? (uuidLike.test(payload.role) ? payload.role : undefined);
        const permissions = await loadRolePermissions(roleId);

        req.user = {
            id: payload.sub,
            email: payload.email,
            role: payload.role,
            roleId,
            hotelId: payload.hotelId,
            planTier: payload.planTier,
            staff: payload.hotelId ? { hotelId: payload.hotelId, roleId } : undefined,
        };
        req.ability = defineAbilityFor(req.user, permissions);

        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
}

export function authorize(...roles: string[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized: Authentication required' });
            return;
        }

        const userRoles = [req.user.role, req.user.roleId].filter(Boolean);

        if (!userRoles.some((role) => roles.includes(role!))) {
            res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
            return;
        }

        next();
    };
}
