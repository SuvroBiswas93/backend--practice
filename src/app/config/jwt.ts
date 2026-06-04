import jwt from 'jsonwebtoken';
import { env } from './env.config';

type TokenPayload = {
    id: string;
    email: string;
    role: {
        name: string;
        id: string;
    };
    iat: number;
    exp: number;
};

const generateAccessToken = (payload: any) => {
    return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRATION, algorithm: 'HS256' } as jwt.SignOptions);
};

const verifyAccessToken = (token: string) => {
    return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] } as jwt.VerifyOptions);
};

const decodeToken = (token: string) => {
    return jwt.decode(token) as TokenPayload;
};

type TokenConfig = {
    generateAccessToken: (payload: any) => string;
    verifyAccessToken: (token: string) => TokenPayload | null;
    decodeToken: (token: string) => TokenPayload | null;
};

export default {
    generateAccessToken,
    verifyAccessToken,
    decodeToken,
} as TokenConfig;
