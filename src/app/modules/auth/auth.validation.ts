import { z } from 'zod';

export const registerSchema = z.object({
    email: z.string().email(),
    password: z
        .string()
        .min(8)
        .regex(/[A-Z]/, 'Must contain uppercase')
        .regex(/[a-z]/, 'Must contain lowercase')
        .regex(/[0-9]/, 'Must contain number')
        .regex(/[^A-Za-z0-9]/, 'Must contain special char'),
    firstName: z.string().min(2).max(50).optional(),
    lastName: z.string().min(2).max(50).optional(),
    phone: z
        .string()
        .regex(/^\+?[1-9]\d{1,14}$/)
        .optional(),
    avatarUrl: z.url().nullable(),
    role: z.enum(['HOTEL_ADMIN', 'HOTEL_OWNER', 'SUPER_ADMIN', 'USER']),
    status: z.enum(['ACTIVE', 'INACTIVE']),
    provider: z.enum(['GOOGLE', 'EMAIL']),
});

export const loginSchema = z.object({
    email: z.email(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const logoutSchema = z.object({
    email: z.string(),
    password: z.string(),
});

export const refreshSchema = z.object({
    email: z.string(),
    password: z.string(),
});

export const verifyEmailSchema = z.object({
    email: z.string(),
    password: z.string(),
});

export const forgotPasswordSchema = z.object({
    email: z.string(),
    password: z.string(),
});

export const resetPasswordSchema = z.object({
    email: z.string(),
    password: z.string(),
});

export const changePasswordSchema = z.object({
    email: z.string(),
    password: z.string(),
});

export const meSchema = z.object({
    email: z.string(),
    password: z.string(),
});

export const googleSchema = z.object({
    email: z.string(),
    password: z.string(),
});

export const googleCallbackSchema = z.object({
    email: z.string(),
    password: z.string(),
});

const updateProfileSchema = z.object({
    firstName: z.string().min(2).max(50).optional(),
    lastName: z.string().min(2).max(50).optional(),
    phone: z
        .string()
        .regex(/^\+?[1-9]\d{1,14}$/)
        .optional(),
    avatarUrl: z.url().optional(),
});

export type RegisterBody = z.infer<typeof registerSchema>;
export type LoginBody = z.infer<typeof loginSchema>;
export type LogoutBody = z.infer<typeof logoutSchema>;
export type RefreshBody = z.infer<typeof refreshSchema>;
export type VerifyEmailBody = z.infer<typeof verifyEmailSchema>;
export type ForgotPasswordBody = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordBody = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordBody = z.infer<typeof changePasswordSchema>;
export type MeBody = z.infer<typeof meSchema>;
export type GoogleBody = z.infer<typeof googleSchema>;
export type GoogleCallbackBody = z.infer<typeof googleCallbackSchema>;
export type UpdateProfileBody = z.infer<typeof updateProfileSchema>;
