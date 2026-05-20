export interface IApiResponse<T> {
    success: boolean;
    status: string;
    message: string;
    data?: T;
    meta?: {
        page: number;
        limit: number;
        total: number;
        totalPage: number;
    };
}
