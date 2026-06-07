import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();

export const envSchema = z.object({
    // Server
    NODE_ENV: z.enum(['development', 'staging', 'production', 'dev', 'test']).transform((val) => {
        if (val === 'dev') return 'development';
        if (val === 'test') return 'development';
        return val;
    }),
    PORT: z.coerce.number().default(3000),
    API_URL: z.url().trim(),
    FRONTEND_URL: z.url().trim(),

    // Database
    DATABASE_URL: z.string(),

    // Super Admin
    SUPER_ADMIN_EMAIL: z.email().trim().optional().default('superadmin@example.com'),
    SUPER_ADMIN_PASSWORD: z.string().min(8).optional().default('Admin@123'),

    // Redis
    REDIS_HOST: z.string().trim(),
    REDIS_PORT: z.coerce.number(),
    REDIS_PASSWORD: z.string(),

    // JWT
    JWT_SECRET: z.string().min(32),
    JWT_ACCESS_EXPIRATION: z.union([z.string(), z.number()]), // e.g. "15m"
    JWT_REFRESH_EXPIRATION: z.union([z.string(), z.number()]), // e.g. "7d"
    JWT_RESET_PASSWORD_EXPIRATION: z.union([z.string(), z.number()]), // e.g. "10m"
    JWT_VERIFY_EMAIL_EXPIRATION: z.union([z.string(), z.number()]), // e.g. "24h"

    // Google OAuth
    GOOGLE_CLIENT_ID: z.string(),
    GOOGLE_CLIENT_SECRET: z.string(),
    GOOGLE_CALLBACK_URL: z.url().trim(),

    // Email (Resend)
    RESEND_API_KEY: z.string(),
    EMAIL_FROM: z.email().trim(),
    EMAIL_FROM_NAME: z.string(),

    // Plans & Pricing
    STARTER_PRICE_ID: z.string(),
    PRO_PRICE_ID: z.string(),
    ENTERPRISE_PRICE_ID: z.string(),

    // Security
    BCRYPT_SALT_ROUNDS: z.coerce.number().default(12),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),

    // Supabase
    SUPABASE_ANON_KEY: z.jwt(),
    SUPABASE_PROJECT_URL: z.url().trim(),
    SUPABASE_SERVICE_ROLE_KEY: z.jwt().optional(),

    // SSLCommerz
    SSLCOMMERZ_STORE_ID: z.string(),
    SSLCOMMERZ_STORE_PASSWORD: z.string(),
    SSLCOMMERZ_IS_LIVE: z.preprocess((val) => val === 'true', z.boolean()),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
    console.error('❌ Invalid environment variables:', z.prettifyError(_env.error));
    process.exit(1);
}

export const env = _env.data;
export type Env = z.infer<typeof envSchema>;
