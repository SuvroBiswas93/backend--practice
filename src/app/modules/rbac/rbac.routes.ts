import { authorize, enforceHotelScope, requirePermission } from '@/app/middleware';
import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { rbacController } from './rbac.controller';
import {
    assignmentIdParamSchema,
    createAssignmentSchema,
    createPermissionSchema,
    createRoleSchema,
    listRolesQuerySchema,
    permissionIdParamSchema,
    roleIdParamSchema,
    updateRoleSchema,
} from './rbac.validation';

const router: Router = express.Router();

router.use(enforceHotelScope);

// --- Permissions ---
router.get('/permissions', requirePermission('permission:read'), rbacController.getAllPermissions);
router.post('/permissions', authorize('SUPER_ADMIN'), requirePermission('permission:create'), validateRequest(createPermissionSchema), rbacController.createPermissionHandler);
router.delete(
    '/permissions/:id',
    authorize('SUPER_ADMIN'),
    requirePermission('permission:delete'),
    validateRequest({ params: permissionIdParamSchema }),
    rbacController.deletePermissionHandler,
);

// --- Assignments ---
router.get('/assignments', requirePermission('role:read'), rbacController.getAllAssignments);
router.post('/assignments', authorize('SUPER_ADMIN'), requirePermission('role:create'), validateRequest(createAssignmentSchema), rbacController.createAssignmentHandler);
router.delete(
    '/assignments/:id',
    authorize('SUPER_ADMIN'),
    requirePermission('role:delete'),
    validateRequest({ params: assignmentIdParamSchema }),
    rbacController.deleteAssignmentHandler,
);

// --- Roles ---
router.get('/', requirePermission('role:read'), validateRequest({ query: listRolesQuerySchema }), rbacController.getAllRoles);
router.post('/', authorize('SUPER_ADMIN'), requirePermission('role:create'), validateRequest(createRoleSchema), rbacController.createRoleHandler);
router.get('/:id', requirePermission('role:read'), validateRequest({ params: roleIdParamSchema }), rbacController.getRole);
router.patch('/:id', requirePermission('role:update'), validateRequest({ params: roleIdParamSchema, body: updateRoleSchema }), rbacController.updateRoleHandler);
router.delete('/:id', authorize('SUPER_ADMIN'), requirePermission('role:delete'), validateRequest({ params: roleIdParamSchema }), rbacController.deleteRoleHandler);

export default router;
