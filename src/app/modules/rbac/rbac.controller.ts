import { getUserPermissions } from '@/services/rbac.service';
import { prisma } from '@db';
import { asyncHandler, successResponse } from '@utils';
import type { Request, Response } from 'express';
import * as rbacService from './rbac.service';
import type { CreateAssignmentBody, CreatePermissionBody, CreateRoleBody, UpdateRoleBody } from './rbac.validation';

function isSuperAdmin(perms: string[]): boolean {
    return perms.includes('*');
}

const getAllRoles = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const hotelId = req.query.hotelId as string | undefined;
    const perms = await getUserPermissions(prisma, userId, null);
    const superAdmin = isSuperAdmin(perms);

    const roles = await rbacService.listRoles(prisma, superAdmin, hotelId);
    successResponse(res, {
        statusCode: 200,
        message: 'Roles fetched successfully',
        data: roles,
    });
});

const getRole = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const role = await rbacService.getRoleById(prisma, id);
    successResponse(res, {
        statusCode: 200,
        message: 'Role fetched successfully',
        data: role,
    });
});

const createRoleHandler = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const body = req.body as CreateRoleBody;
    const perms = await getUserPermissions(prisma, userId, null);
    const superAdmin = isSuperAdmin(perms);

    const role = await rbacService.createRole(prisma, body, superAdmin);
    successResponse(res, {
        statusCode: 201,
        message: 'Role created successfully',
        data: role,
    });
});

const updateRoleHandler = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const body = req.body as UpdateRoleBody;
    const perms = await getUserPermissions(prisma, userId, null);
    const superAdmin = isSuperAdmin(perms);
    const contextHotelId = req.contextHotelId;

    const role = await rbacService.updateRole(prisma, id, body, superAdmin, contextHotelId);
    successResponse(res, {
        statusCode: 200,
        message: 'Role updated successfully',
        data: role,
    });
});

const deleteRoleHandler = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const perms = await getUserPermissions(prisma, userId, null);
    const superAdmin = isSuperAdmin(perms);
    const contextHotelId = req.contextHotelId;

    await rbacService.deleteRole(prisma, id, superAdmin, contextHotelId);
    successResponse(res, {
        statusCode: 200,
        message: 'Role deleted successfully',
    });
});

const getAllPermissions = asyncHandler(async (_req: Request, res: Response) => {
    const permissions = await rbacService.listPermissions(prisma);
    successResponse(res, {
        statusCode: 200,
        message: 'Permissions fetched successfully',
        data: permissions,
    });
});

const createPermissionHandler = asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as CreatePermissionBody;
    const permission = await rbacService.createPermission(prisma, body.name);
    successResponse(res, {
        statusCode: 201,
        message: 'Permission created successfully',
        data: permission,
    });
});

const deletePermissionHandler = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    await rbacService.deletePermission(prisma, id);
    successResponse(res, {
        statusCode: 200,
        message: 'Permission deleted successfully',
    });
});

const getAllAssignments = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const hotelId = req.query.hotelId as string | undefined;
    const perms = await getUserPermissions(prisma, userId, null);
    const superAdmin = isSuperAdmin(perms);

    const assignments = await rbacService.listAssignments(prisma, superAdmin, hotelId);
    successResponse(res, {
        statusCode: 200,
        message: 'Assignments fetched successfully',
        data: assignments,
    });
});

const createAssignmentHandler = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const body = req.body as CreateAssignmentBody;
    const perms = await getUserPermissions(prisma, userId, null);
    const superAdmin = isSuperAdmin(perms);
    const contextHotelId = req.contextHotelId;

    const assignment = await rbacService.createAssignment(prisma, body, superAdmin, contextHotelId);
    successResponse(res, {
        statusCode: 201,
        message: 'Assignment created successfully',
        data: assignment,
    });
});

const deleteAssignmentHandler = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const perms = await getUserPermissions(prisma, userId, null);
    const superAdmin = isSuperAdmin(perms);
    const contextHotelId = req.contextHotelId;

    await rbacService.deleteAssignment(prisma, id, superAdmin, contextHotelId);
    successResponse(res, {
        statusCode: 200,
        message: 'Assignment deleted successfully',
    });
});

export const rbacController = {
    getAllRoles,
    getRole,
    createRoleHandler,
    updateRoleHandler,
    deleteRoleHandler,
    getAllPermissions,
    createPermissionHandler,
    deletePermissionHandler,
    getAllAssignments,
    createAssignmentHandler,
    deleteAssignmentHandler,
};

export default rbacController;
