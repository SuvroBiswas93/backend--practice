import type { NextFunction, Request, Response } from 'express';

const API_PREFIX = '/api/v1';

type RouteMatcher = {
    exact: string;
    prefix: string | null;
    isRoot: boolean;
};

function normalizeRequestPath(path: string): string {
    let normalized = path.replace(/\/$/, '') || '';

    if (normalized === API_PREFIX) {
        return '';
    }

    if (normalized.startsWith(`${API_PREFIX}/`)) {
        normalized = normalized.slice(API_PREFIX.length);
    }

    return normalized;
}

function createMatchers(routes: readonly string[]): RouteMatcher[] {
    return routes.map((route) => {
        const exact = route.replace(/\/$/, '') || '';
        return {
            exact,
            prefix: exact ? `${exact}/` : null,
            isRoot: route === '/',
        };
    });
}

function isPublicPath(normalized: string, matchers: RouteMatcher[]): boolean {
    return matchers.some(({ exact, prefix, isRoot }) => {
        if (isRoot) {
            return normalized === '';
        }
        if (normalized === exact) {
            return true;
        }
        return prefix !== null && normalized.startsWith(prefix);
    });
}

/**
 * Marks requests that match configured public routes so auth middleware can skip them.
 */
export function allowPublicRoutes(routes: readonly string[]) {
    const matchers = createMatchers(routes);
    console.log('🚀 ~ publicRoutesMiddleware.ts:53 ~ allowPublicRoutes ~ matchers:', matchers);

    return (req: Request, _res: Response, next: NextFunction): void => {
        const normalized = normalizeRequestPath(req.path);
        req.isPublicRoute = isPublicPath(normalized, matchers);
        next();
    };
}
