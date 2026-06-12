export {};

declare global {
    namespace Express {
        interface User {
            id: string;
            email: string;
            role: {
                name: string;
                id: string;
            };
        }

        interface Request {
            user?: User;
            contextHotelId?: string;
            body: Record<string, unknown>;
            query: Record<string, unknown>;
            params: Record<string, unknown>;
            isPublicRoute?: boolean;
            permissions?: string[];
        }
    }
}
