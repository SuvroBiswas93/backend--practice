import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { requirePermission } from '@/app/middleware';
import { createTableSchema, updateTableSchema, tableIdParamsSchema } from './table.validation';
import { createTableHandler, getTablesHandler, updateTableHandler, deleteTableHandler } from './table.controller';

const router: Router = Router();

// POST /api/v1/restaurants/tables
router.post('/', requirePermission('table:create'), validateRequest(createTableSchema), createTableHandler);

// GET /api/v1/restaurants/tables
router.get('/', requirePermission('table:read'), getTablesHandler);

// PATCH /api/v1/restaurants/tables/:id
router.patch('/:id', requirePermission('table:update'), validateRequest({ params: tableIdParamsSchema, body: updateTableSchema }), updateTableHandler);

// DELETE /api/v1/restaurants/tables/:id
router.delete('/:id', requirePermission('table:delete'), validateRequest({ params: tableIdParamsSchema }), deleteTableHandler);

export default router;
