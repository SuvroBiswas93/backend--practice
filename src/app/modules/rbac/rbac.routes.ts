import express from 'express';

import { requirePermission } from '@/app/middleware';
import { rbacController } from './rbac.controller';

const rbacRouter: express.Router = express.Router();

rbacRouter.get('/', requirePermission('READ_ROLE'), rbacController.getAllRoles);
rbacRouter.get('/permissions', requirePermission('READ_PERMISSION'), rbacController.getAllPermissions);

export default rbacRouter;
