import { prisma } from '@db';
import { asyncHandler } from '@utils/asyncHandler';
import { successResponse } from '@utils/successResponse';

const getAllRoles = asyncHandler(async (_req, res) => {
    const roles = await prisma.role.findMany();
    successResponse(res, {
        statusCode: 200,
        message: 'Roles fetched successfully',
        data: roles,
    });
});

const getAllPermissions = asyncHandler(async (_req, res) => {
    const permissions = await prisma.permission.findMany();
    successResponse(res, {
        statusCode: 200,
        message: 'Permissions fetched successfully',
        data: permissions,
    });
});

export const rbacController = {
    getAllRoles,
    getAllPermissions,
};

export default rbacController;
