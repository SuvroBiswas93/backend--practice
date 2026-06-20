import path from 'path';
import swaggerJsdoc from 'swagger-jsdoc';
import { fileURLToPath } from 'url';
import { env } from './env.config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Builder Hotel API',
            version: '1.0.0',
            description: 'Complete API documentation for the Hotel Builder project.',
            contact: { name: 'Developer' },
        },
        servers: [
            {
                url: env.NODE_ENV === 'production' ? '/api/v1' : 'http://localhost:5000/api/v1',
                description: env.NODE_ENV === 'production' ? 'Production server' : 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        tags: [
            {
                name: 'Auth',
                description: 'Authentication routes',
            },
            {
                name: 'RBAC',
                description: 'RBAC routes',
            },
            {
                name: 'Hotels',
                description: 'Hotel routes',
            },
            {
                name: 'Room Types',
                description: 'Room type routes',
            },
            {
                name: 'Rooms',
                description: 'Room routes',
            },
            {
                name: 'Room Images',
                description: 'Room routes',
            },
            {
                name: 'Room Bookings',
                description: 'Room routes',
            },
            {
                name: 'Room Availabilities',
                description: 'Room routes',
            },
            {
                name: 'Room Amenities',
                description: 'Room routes',
            },
            {
                name: 'Restaurant Billing',
                description: 'Restaurant routes',
            },
            {
                name: 'Restaurant Menu Categories',
                description: 'Restaurant routes',
            },
            {
                name: 'Restaurant Menu Items',
                description: 'Restaurant routes',
            },
            {
                name: 'Restaurant Orders',
                description: 'Restaurant routes',
            },
            {
                name: 'Restaurant Reservations',
                description: 'Restaurant routes',
            },
            {
                name: 'Restaurant Tables',
                description: 'Restaurant routes',
            },
            {
                name: 'Availability',
                description: 'Availability routes',
            },
            {
                name: 'Facilities',
                description: 'Facility management routes',
            },
            {
                name: 'Payments',
                description: 'Payment routes',
            },
        ],
    },
    apis: [
        path.join(__dirname, './swagger.schemas.ts'),
        path.join(__dirname, '../modules/**/*.swagger.ts'),
        path.join(__dirname, './swagger.schemas.js'),
        path.join(__dirname, '../modules/**/*.swagger.js'),
        './src/app/config/swagger.schemas.ts',
        './src/app/modules/**/*.swagger.ts',
    ],
};

const swaggerUiOptions = {
    explorer: true,
    swaggerOptions: {
        docExpansion: 'none',
    },
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerSpec, swaggerUiOptions };
