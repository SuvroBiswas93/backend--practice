import { authenticate } from '@/app/middleware';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

describe('authenticate middleware', () => {
    const mockRequest: Request = {
        headers: {
            authorization: 'Bearer fake-token',
        },
        isPublicRoute: false,
    };

    const mockResponse: Response = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
    };

    const mockNext: NextFunction = jest.fn();

    it('should call next if the request is a public route', async () => {
        mockRequest.isPublicRoute = true;

        await authenticate(mockRequest, mockResponse, mockNext);

        expect(mockNext).toHaveBeenCalled();
    });

    it('should call next with an AppError if the token is missing', async () => {
        mockRequest.isPublicRoute = false;
        mockRequest.headers.authorization = undefined;
        mockRequest.cookies = {};

        await authenticate(mockRequest, mockResponse, mockNext);

        expect(mockResponse.status).toHaveBeenCalledWith(401);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            status: 401,
            message: 'Authentication required',
        });
        expect(mockNext).not.toHaveBeenCalled();
    });

    it('should call next with an AppError if the token is invalid', async () => {
        mockRequest.isPublicRoute = false;
        mockRequest.headers.authorization = 'Bearer invalid-token';

        await authenticate(mockRequest, mockResponse, mockNext);

        expect(mockResponse.status).toHaveBeenCalledWith(401);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            status: 401,
            message: 'Authentication required',
        });
        expect(mockNext).not.toHaveBeenCalled();
    });

    it('should call next with an AppError if the token payload is invalid', async () => {
        mockRequest.isPublicRoute = false;
        mockRequest.headers.authorization = 'Bearer valid-token';

        jest.spyOn(jwt, 'verify').mockImplementationOnce(() => {
            throw new Error('Invalid token payload');
        });

        await authenticate(mockRequest, mockResponse, mockNext);

        expect(mockResponse.status).toHaveBeenCalledWith(401);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            status: 401,
            message: 'Authentication required',
        });
        expect(mockNext).not.toHaveBeenCalled();
    });

    it('should call next with the user object if the token payload is valid', async () => {
        mockRequest.isPublicRoute = false;
        mockRequest.headers.authorization = 'Bearer valid-token';

        const tokenPayload = {
            id: '123',
            email: 'test@example.com',
            role: 'ADMIN',
            roleId: '456',
            iat: 1632489600,
            exp: 1632489600 + 3600,
        };

        jest.spyOn(jwt, 'verify').mockImplementationOnce(() => tokenPayload);

        await authenticate(mockRequest, mockResponse, mockNext);

        expect(mockResponse.status).not.toHaveBeenCalled();
        expect(mockResponse.json).not.toHaveBeenCalled();
        expect(mockNext).toHaveBeenCalledWith({
            user: {
                id: tokenPayload.id,
                email: tokenPayload.email,
                role: {
                    name: tokenPayload.role,
                    id: tokenPayload.roleId,
                },
            },
        });
    });
});
