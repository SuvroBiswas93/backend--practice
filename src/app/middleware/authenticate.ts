import { env } from '@/app/config/env.config';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import z from 'zod';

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
    userId: z.string(),
    email: z.string(),
    role: z.string(),
    iat: z.number(),
    exp: z.number(),
});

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

        req.user = {
            id: payload.userId,
            email: payload.email,
            role: payload.role,
        };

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
