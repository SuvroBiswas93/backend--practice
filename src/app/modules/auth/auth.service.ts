import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { UserRole, UserStatus } from '@/generated/prisma/enums';
import { prisma } from '@/lib/prisma';
import { env } from '@/app/config/env.config';
import {
    ConflictError,
    ForbiddenError,
    NotFoundError,
    UnauthorizedError,
    ValidationError,
} from '@/app/utils/errors/api-error';
import type {
    ChangePasswordBody,
    ForgotPasswordBody,
    LoginBody,
    RegisterBody,
    ResetPasswordBody,
} from './auth.validation';

type RequestMeta = {
    ipAddress?: string;
    userAgent?: string;
};

type AuthUser = Awaited<ReturnType<typeof findUserForAuth>>;

const userSelect = {
    id: true,
    email: true,
    firstName: true,
    lastName: true,
    avatarUrl: true,
    role: true,
    roleId: true,
    status: true,
    emailVerified: true,
    emailVerifiedAt: true,
    provider: true,
    planTier: true,
    createdAt: true,
    updatedAt: true,
    ownedHotels: {
        select: {
            id: true,
            name: true,
            slug: true,
        },
        take: 1,
    },
    staffAssignments: {
        where: { isActive: true },
        select: {
            id: true,
            hotelId: true,
            role: true,
            roleId: true,
        },
        take: 1,
    },
} as const;

const authUserSelect = {
    ...userSelect,
    passwordHash: true,
    passwordChangedAt: true,
    lockUntil: true,
    loginAttempts: true,
} as const;

function tokenHash(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
}

function randomToken(): string {
    return crypto.randomBytes(32).toString('hex');
}

function addDuration(duration: string): Date {
    const match = /^(\d+)([smhd])$/.exec(duration.trim());
    if (!match) return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const value = Number(match[1]);
    const unit = match[2] as 's' | 'm' | 'h' | 'd';
    const multipliers: Record<string, number> = {
        s: 1000,
        m: 60 * 1000,
        h: 60 * 60 * 1000,
        d: 24 * 60 * 60 * 1000,
    };

    const multiplier = multipliers[unit] ?? 7 * 24 * 60 * 60 * 1000;

    return new Date(Date.now() + value * multiplier);
}

async function findUserForAuth(email: string) {
    return prisma.user.findUnique({
        where: { email },
        select: authUserSelect,
    });
}

function getPrimaryHotelId(user: NonNullable<AuthUser>): string | undefined {
    return user.staffAssignments[0]?.hotelId ?? user.ownedHotels[0]?.id;
}

function getTokenRole(user: NonNullable<AuthUser>): { role: string; roleId?: string } {
    const roleId = user.staffAssignments[0]?.roleId ?? user.roleId ?? undefined;

    return {
        role: roleId ?? user.staffAssignments[0]?.role ?? user.role,
        roleId,
    };
}

function sanitizeUser(user: NonNullable<AuthUser>) {
    return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl,
        role: user.role,
        roleId: user.roleId,
        status: user.status,
        emailVerified: user.emailVerified,
        emailVerifiedAt: user.emailVerifiedAt,
        provider: user.provider,
        planTier: user.planTier,
        hotelId: getPrimaryHotelId(user),
        staff: user.staffAssignments[0] ?? null,
        hotel: user.ownedHotels[0] ?? null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}

function signAccessToken(user: NonNullable<AuthUser>): string {
    const { role, roleId } = getTokenRole(user);

    return jwt.sign(
        {
            sub: user.id,
            email: user.email,
            role,
            roleId,
            hotelId: getPrimaryHotelId(user),
            planTier: user.planTier,
        },
        env.JWT_SECRET,
        { expiresIn: env.JWT_ACCESS_EXPIRATION as jwt.SignOptions['expiresIn'] },
    );
}

function signRefreshToken(user: NonNullable<AuthUser>): string {
    return jwt.sign(
        {
            sub: user.id,
            type: 'refresh',
        },
        env.JWT_SECRET,
        { expiresIn: env.JWT_REFRESH_EXPIRATION as jwt.SignOptions['expiresIn'] },
    );
}

async function issueTokens(user: NonNullable<AuthUser>, meta: RequestMeta) {
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    await prisma.session.create({
        data: {
            userId: user.id,
            refreshToken: tokenHash(refreshToken),
            accessToken: tokenHash(accessToken),
            ipAddress: meta.ipAddress,
            userAgent: meta.userAgent,
            expiresAt: addDuration(env.JWT_REFRESH_EXPIRATION),
        },
    });

    return {
        accessToken,
        refreshToken,
        expiresIn: env.JWT_ACCESS_EXPIRATION,
    };
}

async function revokeSession(refreshToken?: string): Promise<void> {
    if (!refreshToken) return;

    await prisma.session.updateMany({
        where: {
            refreshToken: tokenHash(refreshToken),
            isValid: true,
        },
        data: { isValid: false },
    });
}

const register = async (data: RegisterBody, meta: RequestMeta = {}) => {
    const existing = await prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true },
    });

    if (existing) {
        throw new ConflictError('User already exists with this email');
    }

    const verificationToken = randomToken();
    const passwordHash = await bcrypt.hash(data.password, env.BCRYPT_SALT_ROUNDS);

    const user = await prisma.user.create({
        data: {
            email: data.email,
            passwordHash,
            firstName: data.firstName,
            lastName: data.lastName,
            avatarUrl: data.avatarUrl ?? null,
            role: UserRole.OWNER,
            status: UserStatus.PENDING_VERIFICATION,
            provider: 'email',
            emailVerificationToken: tokenHash(verificationToken),
            emailVerificationExpires: addDuration(env.JWT_VERIFY_EMAIL_EXPIRATION),
        },
        select: authUserSelect,
    });

    const tokens = await issueTokens(user, meta);

    return {
        user: sanitizeUser(user),
        tokens,
        verificationToken: env.NODE_ENV === 'production' ? undefined : verificationToken,
    };
};

const login = async (data: LoginBody, meta: RequestMeta = {}) => {
    const user = await findUserForAuth(data.email);

    if (!user || !user.passwordHash) {
        throw new UnauthorizedError('Invalid email or password');
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
        throw new ForbiddenError('Account is temporarily locked');
    }

    const passwordMatched = await bcrypt.compare(data.password, user.passwordHash);

    if (!passwordMatched) {
        const attempts = user.loginAttempts + 1;
        await prisma.user.update({
            where: { id: user.id },
            data: {
                loginAttempts: attempts,
                lockUntil: attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
            },
        });

        throw new UnauthorizedError('Invalid email or password');
    }

    if (user.status !== UserStatus.ACTIVE && user.status !== UserStatus.PENDING_VERIFICATION) {
        throw new ForbiddenError('Account is not active');
    }

    await prisma.user.update({
        where: { id: user.id },
        data: {
            loginAttempts: 0,
            lockUntil: null,
            lastLoginAt: new Date(),
            lastLoginIp: meta.ipAddress,
        },
    });

    const tokens = await issueTokens(user, meta);

    return {
        user: sanitizeUser(user),
        tokens,
    };
};

const refresh = async (refreshToken: string, meta: RequestMeta = {}) => {
    if (!refreshToken) {
        throw new UnauthorizedError('Refresh token is required');
    }

    let payload: jwt.JwtPayload;
    try {
        payload = jwt.verify(refreshToken, env.JWT_SECRET) as jwt.JwtPayload;
    } catch {
        throw new UnauthorizedError('Invalid refresh token');
    }

    if (payload.type !== 'refresh' || typeof payload.sub !== 'string') {
        throw new UnauthorizedError('Invalid refresh token');
    }

    const session = await prisma.session.findFirst({
        where: {
            refreshToken: tokenHash(refreshToken),
            userId: payload.sub,
            isValid: true,
            expiresAt: { gt: new Date() },
        },
    });

    if (!session) {
        throw new UnauthorizedError('Refresh session expired or revoked');
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: authUserSelect,
    });

    if (!user || user.status === UserStatus.SUSPENDED || user.status === UserStatus.INACTIVE) {
        throw new UnauthorizedError('User is not allowed to refresh token');
    }

    await prisma.session.update({
        where: { id: session.id },
        data: {
            isValid: false,
            lastUsedAt: new Date(),
        },
    });

    const tokens = await issueTokens(user, meta);

    return {
        user: sanitizeUser(user),
        tokens,
    };
};

const logout = async (refreshToken?: string) => {
    await revokeSession(refreshToken);

    return { success: true };
};

const verifyEmail = async (token: string) => {
    const user = await prisma.user.findFirst({
        where: {
            emailVerificationToken: tokenHash(token),
            emailVerificationExpires: { gt: new Date() },
        },
        select: authUserSelect,
    });

    if (!user) {
        throw new ValidationError('Invalid or expired verification token');
    }

    const updated = await prisma.user.update({
        where: { id: user.id },
        data: {
            emailVerified: true,
            emailVerifiedAt: new Date(),
            emailVerificationToken: null,
            emailVerificationExpires: null,
            status: UserStatus.ACTIVE,
        },
        select: authUserSelect,
    });

    return { user: sanitizeUser(updated) };
};

const forgotPassword = async (data: ForgotPasswordBody) => {
    const resetToken = randomToken();
    const resetHash = tokenHash(resetToken);
    const expiresAt = addDuration(env.JWT_RESET_PASSWORD_EXPIRATION);

    await prisma.user.updateMany({
        where: {
            email: data.email,
            passwordHash: { not: null },
        },
        data: {
            passwordResetToken: resetHash,
            passwordResetExpires: expiresAt,
        },
    });

    return {
        message: 'If the email exists, a reset link has been sent',
        resetToken: env.NODE_ENV === 'production' ? undefined : resetToken,
    };
};

const resetPassword = async (data: ResetPasswordBody) => {
    const user = await prisma.user.findFirst({
        where: {
            passwordResetToken: tokenHash(data.token),
            passwordResetExpires: { gt: new Date() },
        },
        select: authUserSelect,
    });

    if (!user) {
        throw new ValidationError('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(data.password, env.BCRYPT_SALT_ROUNDS);

    await prisma.user.update({
        where: { id: user.id },
        data: {
            passwordHash,
            passwordChangedAt: new Date(),
            passwordResetToken: null,
            passwordResetExpires: null,
            loginAttempts: 0,
            lockUntil: null,
        },
    });

    await prisma.session.updateMany({
        where: { userId: user.id },
        data: { isValid: false },
    });

    return { success: true };
};

const changePassword = async (userId: string, data: ChangePasswordBody) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: authUserSelect,
    });

    if (!user) {
        throw new NotFoundError('User not found');
    }

    if (!user.passwordHash) {
        throw new ValidationError('Password login is not enabled for this account');
    }

    const passwordMatched = await bcrypt.compare(data.currentPassword, user.passwordHash);

    if (!passwordMatched) {
        throw new UnauthorizedError('Current password is incorrect');
    }

    const passwordHash = await bcrypt.hash(data.newPassword, env.BCRYPT_SALT_ROUNDS);

    await prisma.user.update({
        where: { id: user.id },
        data: {
            passwordHash,
            passwordChangedAt: new Date(),
        },
    });

    await prisma.session.updateMany({
        where: { userId: user.id },
        data: { isValid: false },
    });

    return { success: true };
};

const me = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: authUserSelect,
    });

    if (!user) {
        throw new NotFoundError('User not found');
    }

    return { user: sanitizeUser(user) };
};

export const authService = {
    register,
    login,
    logout,
    refresh,
    verifyEmail,
    forgotPassword,
    resetPassword,
    changePassword,
    me,
};

export default authService;
