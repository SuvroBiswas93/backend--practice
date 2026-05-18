import type { IApiResponse } from '@/types/api';
import type { Response } from 'express';

export function successResponse<T>(
    res: Response,
    options: {
        statusCode?: number;
        message: string;
        data?: T;
        meta?: IApiResponse<T>['meta'];
    },
) {
    const { statusCode = 200, message, data, meta } = options;

    const responseBody: IApiResponse<T> = {
        success: true,
        status: 'success',
        message,
        ...(data !== undefined && data !== null && { data }),
        ...(meta && { meta }),
    };

    return res.status(statusCode).json(responseBody);
}
