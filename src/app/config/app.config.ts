import { allowPublicRoutes, authenticate } from '@middleware';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { PUBLIC_ROUTES } from './publicRoutes';
import { httpLogger } from './winston.config';

export function defineConfig(app: express.Application) {
    app.use(helmet());
    app.use(cors());
    app.use(cookieParser());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(httpLogger);
    app.use(allowPublicRoutes(PUBLIC_ROUTES));
    // app.use(authenticate);
}
