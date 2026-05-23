import type { AppAbility, AbilityUser } from '@/ability/ability.factory';

export {};

declare global {
    namespace Express {
        interface Request {
            user?: AbilityUser;
            ability?: AppAbility;
            body: Record<string, unknown>;
            query: Record<string, unknown>;
            params: Record<string, unknown>;
        }
    }
}
