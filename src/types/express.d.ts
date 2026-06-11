export {};

type User = {
    id: string;
    email: string;
    role: {
        name: string;
        id: string;
    };
};

declare global {
    namespace Express {
        interface Request {
            user?: User;
            hotelId?: string;
            body: Record<string, unknown>;
            query: Record<string, unknown>;
            params: Record<string, unknown>;
            isPublicRoute?: boolean;
            contextHotelId?: string;
        }
    }
}
