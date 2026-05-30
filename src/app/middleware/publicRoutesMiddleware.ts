import type { NextFunction, Request, Response } from 'express';

/**
 * This middleware is used to allow public routes
 * @param routes Array of public routes
 * @returns middleware
 */

export function allowPublicRoutes(routes: readonly string[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        const matchers = routes.map((route) => {
            const clean = route.replace(/\/$/, '');
            return { exact: clean, prefix: `${clean}/` };
        });

        const isPublicRoute = (): boolean => {
            const normalized = req.path.replace(/\/$/, '').replace('/api/v1', '');
            return matchers.some(({ exact, prefix }) => normalized === exact || normalized === prefix);
        };
        req.isPublicRoute = isPublicRoute();
        next();
    };
}
