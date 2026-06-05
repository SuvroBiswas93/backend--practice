import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createTableSchema, updateTableSchema, tableIdParamsSchema } from './table.validation.js';
import { createTableHandler, getTablesHandler, updateTableHandler, deleteTableHandler } from './table.controller.js';

const router: Router = Router();

// POST /api/v1/restaurants/tables
router.post('/', validateRequest(createTableSchema), createTableHandler);

// GET /api/v1/restaurants/tables
router.get('/', getTablesHandler);

// PATCH /api/v1/restaurants/tables/:id
router.patch('/:id', validateRequest({ params: tableIdParamsSchema, body: updateTableSchema }), updateTableHandler);

// DELETE /api/v1/restaurants/tables/:id
router.delete('/:id', validateRequest({ params: tableIdParamsSchema }), deleteTableHandler);

export default router;

