import { z } from 'zod';

export const roleIdParamSchema = z.object({
    id: z.string().uuid('Role ID must be a valid UUID'),
});

export const permissionIdParamSchema = z.object({
    id: z.string().uuid('Permission ID must be a valid UUID'),
});

export const assignmentIdParamSchema = z.object({
    id: z.string().uuid('Assignment ID must be a valid UUID'),
});

export const createRoleSchema = z.object({
    name: z.string().trim().min(1, 'Role name is required').max(50),
    hotelId: z.string().uuid('Hotel ID must be a valid UUID').optional(),
    permissionNames: z.array(z.string().min(1)).optional(),
});

export const updateRoleSchema = z.object({
    name: z.string().trim().min(1, 'Role name is required').max(50).optional(),
    permissionNames: z.array(z.string().min(1)).optional(),
});

export const createPermissionSchema = z.object({
    name: z.string().trim().min(1, 'Permission name is required').max(100),
});

export const createAssignmentSchema = z.object({
    userId: z.string().uuid('User ID must be a valid UUID'),
    roleId: z.string().uuid('Role ID must be a valid UUID'),
    hotelId: z.string().uuid('Hotel ID must be a valid UUID').optional(),
});

export const listRolesQuerySchema = z.object({
    hotelId: z.string().uuid('Hotel ID must be a valid UUID').optional(),
});

export type CreateRoleBody = z.infer<typeof createRoleSchema>;
export type UpdateRoleBody = z.infer<typeof updateRoleSchema>;
export type CreatePermissionBody = z.infer<typeof createPermissionSchema>;
export type CreateAssignmentBody = z.infer<typeof createAssignmentSchema>;
