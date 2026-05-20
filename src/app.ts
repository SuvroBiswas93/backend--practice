import type { Request, Response } from 'express';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { defineConfig } from '@config/app.config';
import { swaggerSpec, swaggerUiOptions } from '@config/swagger.config';
import { globalErrorHandler, notFoundHandler } from '@middleware/errorMiddleware';
import router from '@/app/routes';


const app: express.Application = express();

defineConfig(app);

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

app.use('/api/v1', router);

app.get('/', (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: '🚀 Welcome to Hotel Builder API',
        docs: '/api-docs',
        version: '1.0.0',
        status: 'running',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
    });
});

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
