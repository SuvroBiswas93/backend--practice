import { env, redis } from '@/app/config';
import { AppError } from '@/app/utils';
import { NotFoundError, UnauthorizedError, ValidationError } from '@/app/utils/errors/api-error';
import type { Prisma, User } from '@/generated/prisma/client';
import { UserRole, UserStatus } from '@/generated/prisma/enums';
import { prisma } from '@db';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { buildResetPasswordHtml, buildVerifyEmailHtml, getResetExpiry, getVerifyExpiry, sendEmail } from '../../emails/send';
import type { ChangePasswordBody, ForgotPasswordBody, LoginBody, RegisterBody, ResetPasswordBody } from './auth.validation';

type RequestMeta = {
    ipAddress?: string;
    userAgent?: string;
};

type AuthUser = Awaited<ReturnType<typeof prisma.user.findUnique>>;

const authUserSelect: Prisma.UserSelect = {
    id: true,
    email: true,
    password: true,
    firstName: true,
    lastName: true,
    avatarUrl: true,
    role: true,
    status: true,
    emailVerified: true,
    emailVerifiedAt: true,
    provider: true,
    createdAt: true,
    // userRoleAssignments: {
    //     select: {
    //         role: {
    //             select: {
    //                 name: true,
    //             },
    //         },
    //     },
    // },
};

async function findUserForAuth(email: string) {
    return prisma.user.findUnique({
        where: { email },
        select: authUserSelect,
    });
}

async function getTokenRole(user: NonNullable<AuthUser>): Promise<{ id: string; name?: string }> {
    const roleName = user.role;
    const role = await prisma.role.findFirst({
        where: { name: roleName },
        select: { id: true },
    });

    return {
        id: role?.id ?? user.id,
        name: roleName,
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
        status: user.status,
        provider: user.provider,
        createdAt: user.createdAt,
    };
}

async function signAccessToken(user: NonNullable<AuthUser>): Promise<string> {
    const { id, name } = await getTokenRole(user);

    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            roleId: id,
            role: name,
        },
        env.JWT_SECRET,
        { expiresIn: env.JWT_ACCESS_EXPIRATION as jwt.SignOptions['expiresIn'] },
    );
}

async function issueTokens(user: NonNullable<AuthUser>, meta: RequestMeta) {
    const accessToken = await signAccessToken(user);

    return {
        accessToken,
        expiresIn: env.JWT_ACCESS_EXPIRATION,
    };
}

function generateToken(): string {
    return crypto.randomBytes(32).toString('hex');
}

async function createUserWithDefaultRole(data: RegisterBody) {
    return prisma.$transaction(async (tx) => {
        const user = await tx.user.create({ data });

        const defaultRole = await tx.role.findFirst({
            where: { name: UserRole.VIEWER },
        });

        if (!defaultRole) throw new AppError(400, 'Default role not found');

        await tx.roleAssignment.create({
            data: {
                userId: user.id,
                roleId: defaultRole.id,
            },
        });

        return user;
    });
}

const register = async (data: RegisterBody, meta: RequestMeta = {}) => {
    const existing = await prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true },
    });

    if (existing) throw new AppError(409, 'User already exists with this email');

    const password = await bcrypt.hash(data.password, env.BCRYPT_SALT_ROUNDS);

    const body = {
        ...data,
        password,
        role: UserRole.VIEWER,
        status: UserStatus.PENDING,
        provider: 'email',
    } as User;

    const user = await createUserWithDefaultRole(body);

    if (!user) throw new AppError(500, 'Failed to create user');

    // Generate verification token and store in Redis
    const token = generateToken();
    await redis.set(`auth:verify:${token}`, JSON.stringify({ userId: user.id, email: user.email }), 'EX', getVerifyExpiry());

    // Send verification email (non-blocking)
    sendEmail({
        to: user.email,
        subject: 'Verify your email',
        html: buildVerifyEmailHtml(token),
    });

    const tokens = await issueTokens(user, meta);

    return {
        user: sanitizeUser(user),
        tokens,
    };
};

const login = async (data: LoginBody, meta: RequestMeta = {}) => {
    const user = await findUserForAuth(data.email);

    if (!user || !user.password) throw new AppError(401, 'Invalid email or password');

    const passwordMatched = await bcrypt.compare(data.password, user.password);

    if (!passwordMatched) throw new AppError(401, 'Invalid email or password');

    if (user.status !== UserStatus.ACTIVE && user.status !== UserStatus.PENDING) {
        throw new AppError(403, 'Account is not active');
    }

    const tokens = await issueTokens(user, meta);

    return {
        user: sanitizeUser(user),
        tokens,
    };
};

const logout = async () => {
    return { success: true };
};

const verifyEmail = async (token: string) => {
    const key = `auth:verify:${token}`;
    const data = await redis.get(key);

    if (!data) throw new AppError(400, 'Invalid or expired verification token');

    const { userId } = JSON.parse(data) as { userId: string; email: string };

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError(404, 'User not found');

    if (user.emailVerified) {
        await redis.del(key);
        throw new AppError(400, 'Email is already verified');
    }

    await prisma.user.update({
        where: { id: userId },
        data: {
            emailVerified: true,
            emailVerifiedAt: new Date(),
            status: UserStatus.ACTIVE,
        },
    });

    await redis.del(key);

    return { success: true };
};

const forgotPassword = async (data: ForgotPasswordBody) => {
    const user = await prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true, email: true },
    });

    // Don't reveal whether the email exists
    if (!user) return { success: true };

    const token = generateToken();
    await redis.set(`auth:reset:${token}`, JSON.stringify({ userId: user.id, email: user.email }), 'EX', getResetExpiry());

    sendEmail({
        to: user.email,
        subject: 'Reset your password',
        html: buildResetPasswordHtml(token),
    });

    return { success: true };
};

const resetPassword = async (data: ResetPasswordBody) => {
    const key = `auth:reset:${data.token}`;
    const stored = await redis.get(key);

    if (!stored) throw new AppError(400, 'Invalid or expired reset token');

    const { userId } = JSON.parse(stored) as { userId: string; email: string };

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError(404, 'User not found');

    const hashedPassword = await bcrypt.hash(data.password, env.BCRYPT_SALT_ROUNDS);

    await prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword },
    });

    await redis.del(key);

    return { success: true };
};

const changePassword = async (userId: string, data: ChangePasswordBody) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (!user) throw new NotFoundError('User not found');

    if (!user.password) throw new ValidationError('Password login is not enabled for this account');

    const passwordMatched = await bcrypt.compare(data.currentPassword, user.password);

    if (!passwordMatched) throw new UnauthorizedError('Current password is incorrect');

    const hashedPassword = await bcrypt.hash(data.newPassword, env.BCRYPT_SALT_ROUNDS);

    await prisma.user.update({
        where: { id: user.id },
        data: {
            password: hashedPassword,
        },
    });

    return { success: true };
};

const me = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (!user) throw new AppError(404, 'User not found');

    return { user: sanitizeUser(user) };
};

export const authService = {
    register,
    login,
    logout,
    verifyEmail,
    forgotPassword,
    resetPassword,
    changePassword,
    me,
};

export default authService;
