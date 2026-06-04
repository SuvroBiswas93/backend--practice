import { errorResponse } from '@utils';
import type { Response } from 'express';

describe('errorResponse', () => {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
    } as unknown as Response;
    it('should return a JSON response with the correct properties', () => {
        const errorResponseData = {
            statusCode: 500,
            message: 'Internal Server Error',
            errorSources: [],
        };
        errorResponse({ res, statusCode: 500, message: 'Internal Server Error', errorSources: [] });
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            ...errorResponseData,
        });
    });

    it('should use the default status code if none is provided', () => {
        const errorResponseData = {
            statusCode: 400,
            message: 'Bad Request',
            errorSources: [],
        };
        errorResponse({ res, message: 'Bad Request', errorSources: [] });
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            ...errorResponseData,
        });
    });

    it('should include error sources if any are provided', () => {
        const errorResponseData = {
            statusCode: 500,
            message: 'Internal Server Error',
            errorSources: [{ path: 'field', message: 'Error in field' }],
        };
        errorResponse({ res, statusCode: 500, message: 'Internal Server Error', errorSources: [{ path: 'field', message: 'Error in field' }] });
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            ...errorResponseData,
        });
    });
});
