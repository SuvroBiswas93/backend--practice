import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();

export const envSchema = z.object({
    // Server
    NODE_ENV: z.enum(['development', 'staging', 'production']),
    PORT: z.coerce.number().default(3000),
    API_URL: z.url().trim(),
    FRONTEND_URL: z.url().trim(),

    // Database
    DATABASE_URL: z.string(),

    // Redis
    REDIS_HOST: z.string(),
    REDIS_PORT: z.coerce.number().default(6379),
    REDIS_PASSWORD: z.string().optional(),

    // JWT
    JWT_SECRET: z.string().min(32),
    JWT_ACCESS_EXPIRATION: z.string(), // e.g. "15m"
    JWT_REFRESH_EXPIRATION: z.string(), // e.g. "7d"
    JWT_RESET_PASSWORD_EXPIRATION: z.string(), // e.g. "10m"
    JWT_VERIFY_EMAIL_EXPIRATION: z.string(), // e.g. "24h"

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

    // Supbase
    SUPABASE_ANON_KEY: z.jwt(),
    SUPABASE_PROJECT_URL: z.url().trim(),

    // SSLCommerz
    SSLCOMMERZ_STORE_ID: z.string(),
    SSLCOMMERZ_STORE_PASSWORD: z.string(),
    SSLCOMMERZ_IS_LIVE: z.enum(["true", "false"]).default("false").transform((val: string) => val === "true"),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
    console.error('❌ Invalid environment variables:', z.prettifyError(_env.error));
    process.exit(1);
}

export const env = _env.data;
export type Env = z.infer<typeof envSchema>;
