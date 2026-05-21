import { globalErrorHandler, notFoundHandler } from '@/app/middleware/errorMiddleware';
import { defineConfig } from '@config/app.config';
import { env } from '@config/env.config';
import { swaggerSpec, swaggerUiOptions } from '@config/swagger.config';
import type { Request, Response } from 'express';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import router from './app/routes';

const app: express.Application = express();

defineConfig(app);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

app.use('/api/v1', router);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

app.get("/", (req:Request, res:Response) => {
    res.status(200).json({
        success: true,
        message: '🚀 Welcome to Hotel Builder API',
        docs: '/api-docs',
        version: '1.0.0',
        status: 'running',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        environment: env.NODE_ENV,
    });
});

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
