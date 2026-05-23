export {};

declare global {
    namespace Express {
        interface Request {
            user: User;
            body: Record<string, unknown>;
            query: Record<string, unknown>;
            params: Record<string, unknown>;
        }
    }
}
