import path from "path";
import { fileURLToPath } from "url";
import swaggerJsdoc from "swagger-jsdoc";
import { env } from "./env.config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Builder Hotel API",
            version: "1.0.0",
            description: "Complete API documentation for the Hotel Builder project.",
            contact: { name: "Developer" },
        },
        servers: [
            {
                url: env.NODE_ENV === "production" ? "/api/v1" : "http://localhost:5000/api/v1",
                description: env.NODE_ENV === "production" ? "Production server" : "Development server",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
    },
    apis: [
        path.join(__dirname, "./swagger.schemas.ts"),
        path.join(__dirname, "../modules/**/*.swagger.ts"),
        path.join(__dirname, "./swagger.schemas.js"),
        path.join(__dirname, "../modules/**/*.swagger.js"),
        "./src/app/config/swagger.schemas.ts",
        "./src/app/modules/**/*.swagger.ts",
    ],
};

const swaggerUiOptions = {
    explorer: true,
    swaggerOptions: {
        docExpansion: "none",
    },
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerSpec, swaggerUiOptions };
