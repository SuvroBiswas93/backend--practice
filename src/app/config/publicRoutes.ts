export const PUBLIC_ROUTES = [
    '/',
    '/auth/login',
    '/auth/register',
    '/auth/logout',
    '/auth/verify-email',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/auth/google',
    '/auth/google/callback',
    '/api-docs',
] as const;

export type PublicRoute = (typeof PUBLIC_ROUTES)[number];
