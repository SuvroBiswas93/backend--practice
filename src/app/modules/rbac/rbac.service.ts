import { HOTEL_PERMISSIONS } from '@config';
import type { TPrisma } from '@db';
import { invalidateUserPermissionsCache } from '@/services/rbac.cache.service';
import { AppError } from '@utils';
import { UserRole } from '@/generated/prisma/enums';

const HOTEL_PERMISSION_VALUES = Object.values(HOTEL_PERMISSIONS).flat();

function validateHotelPermissions(permissionNames: string[]): void {
    const invalid = permissionNames.filter((p: string) => !HOTEL_PERMISSION_VALUES.includes(p as any));
    if (invalid.length > 0) {
        throw new AppError(400, `Cannot assign global permissions in hotel scope: ${invalid.join(', ')}`);
    }
}

export async function createRole(prisma: TPrisma, data: { name: string; hotelId?: string; permissionNames?: string[] }, isSuperAdmin: boolean) {
    if (data.permissionNames && data.permissionNames.length > 0) {
        if (!isSuperAdmin && data.hotelId) {
            validateHotelPermissions(data.permissionNames);
        }
    }

    return prisma.$transaction(async (tx) => {
        const role = await tx.role.create({
            data: {
                name: data.name,
                hotelId: data.hotelId ?? null,
            },
        });

        if (data.permissionNames && data.permissionNames.length > 0) {
            const permissions = await tx.permission.findMany({
                where: { name: { in: data.permissionNames } },
            });
            await tx.role.update({
                where: { id: role.id },
                data: { permissions: { connect: permissions.map((p) => ({ id: p.id })) } },
            });
        }

        return tx.role.findUnique({
            where: { id: role.id },
            include: { permissions: true },
        });
    });
}

export async function updateRole(prisma: TPrisma, id: string, data: { name?: string; permissionNames?: string[] }, isSuperAdmin: boolean, contextHotelId?: string) {
    const existing = await prisma.role.findUnique({
        where: { id },
        include: { permissions: true },
    });

    if (!existing) throw new AppError(404, 'Role not found');

    if (!isSuperAdmin) {
        if (!existing.hotelId || existing.hotelId !== contextHotelId) {
            throw new AppError(403, 'You can only update roles within your hotel');
        }
    }

    if (data.permissionNames) {
        if (!isSuperAdmin && existing.hotelId) {
            validateHotelPermissions(data.permissionNames);
        }
    }

    return prisma.$transaction(async (tx) => {
        if (data.permissionNames) {
            const permissions = await tx.permission.findMany({
                where: { name: { in: data.permissionNames } },
            });
            await tx.role.update({
                where: { id },
                data: {
                    ...(data.name && { name: data.name }),
                    permissions: { set: permissions.map((p) => ({ id: p.id })) },
                },
            });
        } else {
            await tx.role.update({
                where: { id },
                data: {
                    ...(data.name && { name: data.name }),
                },
            });
        }

        return tx.role.findUnique({
            where: { id },
            include: { permissions: true },
        });
    });
}

export async function deleteRole(prisma: TPrisma, id: string, isSuperAdmin: boolean, contextHotelId?: string) {
    const existing = await prisma.role.findUnique({
        where: { id },
        include: { _count: { select: { assignments: true } } },
    });
    if (!existing) throw new AppError(404, 'Role not found');

    if (!isSuperAdmin) {
        if (!existing.hotelId || existing.hotelId !== contextHotelId) {
            throw new AppError(403, 'You can only delete roles within your hotel');
        }
    }

    if (existing._count.assignments > 0) {
        throw new AppError(400, 'Cannot delete role with active assignments. Remove assignments first.');
    }

    await prisma.role.delete({ where: { id } });
}

export async function listRoles(prisma: TPrisma, isSuperAdmin: boolean, hotelId?: string) {
    const where: Record<string, unknown> = {};

    if (hotelId) {
        where.hotelId = hotelId;
    } else if (!isSuperAdmin) {
        throw new AppError(403, 'Hotel ID is required');
    }

    return prisma.role.findMany({
        where: Object.keys(where).length > 0 ? where : undefined,
        include: {
            permissions: true,
            _count: { select: { assignments: true } },
        },
        orderBy: { name: 'asc' },
    });
}

export async function getRoleById(prisma: TPrisma, id: string) {
    const role = await prisma.role.findUnique({
        where: { id },
        include: {
            permissions: true,
            assignments: {
                include: {
                    user: {
                        select: { id: true, email: true, firstName: true, lastName: true },
                    },
                },
            },
        },
    });
    if (!role) throw new AppError(404, 'Role not found');
    return role;
}

export async function listPermissions(prisma: TPrisma) {
    return prisma.permission.findMany({
        orderBy: { name: 'asc' },
        include: { _count: { select: { roles: true } } },
    });
}

export async function createPermission(prisma: TPrisma, name: string) {
    const existing = await prisma.permission.findUnique({ where: { name } });
    if (existing) throw new AppError(409, 'Permission already exists');

    return prisma.permission.create({ data: { name } });
}

export async function deletePermission(prisma: TPrisma, id: string) {
    const existing = await prisma.permission.findUnique({
        where: { id },
        include: { _count: { select: { roles: true } } },
    });
    if (!existing) throw new AppError(404, 'Permission not found');
    if (existing._count.roles > 0) {
        throw new AppError(400, 'Cannot delete permission assigned to roles. Remove from roles first.');
    }

    await prisma.permission.delete({ where: { id } });
}

export async function listAssignments(prisma: TPrisma, isSuperAdmin: boolean, hotelId?: string) {
    const where: Record<string, unknown> = {};

    if (hotelId) {
        where.hotelId = hotelId;
    } else if (!isSuperAdmin) {
        throw new AppError(403, 'Hotel ID is required');
    }

    return prisma.roleAssignment.findMany({
        where: Object.keys(where).length > 0 ? where : undefined,
        include: {
            user: { select: { id: true, email: true, firstName: true, lastName: true } },
            role: { include: { permissions: true } },
        },
        orderBy: { id: 'asc' },
    });
}

export async function createAssignment(prisma: TPrisma, data: { userId: string; roleId: string; hotelId?: string }, isSuperAdmin: boolean, contextHotelId?: string) {
    const role = await prisma.role.findUnique({ where: { id: data.roleId } });
    if (!role) throw new AppError(404, 'Role not found');

    const effectiveHotelId = data.hotelId ?? role.hotelId;

    if (!isSuperAdmin) {
        if (!effectiveHotelId || effectiveHotelId !== contextHotelId) {
            throw new AppError(403, 'You can only assign roles within your hotel');
        }
    }

    const existing = await prisma.roleAssignment.findFirst({
        where: { userId: data.userId, roleId: data.roleId, hotelId: effectiveHotelId ?? null },
    });
    if (existing) throw new AppError(409, 'User already has this role assigned in this hotel');

    const assignment = await prisma.roleAssignment.create({
        data: {
            userId: data.userId,
            roleId: data.roleId,
            hotelId: effectiveHotelId ?? null,
        },
        include: {
            user: { select: { id: true, email: true, firstName: true, lastName: true } },
            role: { include: { permissions: true } },
        },
    });

    await invalidateUserPermissionsCache(data.userId);

    if (Object.values(UserRole).includes(role.name as UserRole)) {
        await prisma.user.update({
            where: { id: data.userId },
            data: { role: role.name as UserRole },
        });
    }

    return assignment;
}

export async function deleteAssignment(prisma: TPrisma, id: string, isSuperAdmin: boolean, contextHotelId?: string) {
    const existing = await prisma.roleAssignment.findUnique({
        where: { id },
        include: { role: true },
    });
    if (!existing) throw new AppError(404, 'Assignment not found');

    if (!isSuperAdmin) {
        if (!existing.hotelId || existing.hotelId !== contextHotelId) {
            throw new AppError(403, 'You can only remove assignments within your hotel');
        }
    }

    await prisma.roleAssignment.delete({ where: { id } });

    await invalidateUserPermissionsCache(existing.userId);
}
