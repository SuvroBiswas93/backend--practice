import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import z from 'zod';
import { defineAbilityFor } from '@/ability/ability.factory';

interface JwtPayload {
    sub: string;
    email: string;
    role: string;
    hotelId?: string;
    planTier?: string;
    iat: number;
    exp: number;
}

const jwtSchema = z.object({
    sub: z.string(),
    email: z.string(),
    role: z.string(),
    hotelId: z.string().optional(),
    planTier: z.string().optional(),
    iat: z.number(),
    exp: z.number(),
});

export function authenticate(req: Request, res: Response, next: NextFunction): void {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader?.replace('Bearer ', '') || req.cookies?.accessToken;

        if (!token) {
            res.status(401).json({ error: 'No token provided' });
            return;
        }

        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as JwtPayload;
        const payload = jwtSchema.parse(decoded);
        req.user = {
            id: payload.sub,
            email: payload.email,
            role: payload.role,
            hotelId: payload.hotelId,
            planTier: payload.planTier,
            staff: payload.hotelId ? { hotelId: payload.hotelId } : undefined,
        };
        req.ability = defineAbilityFor(req.user);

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

        if (!req.user.role || !roles.includes(req.user.role)) {
            res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
            return;
        }

        next();
    };
}
