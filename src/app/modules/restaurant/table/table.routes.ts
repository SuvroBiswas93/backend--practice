import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createTableSchema,
    updateTableSchema,
    tableIdParamsSchema,
} from './table.validation.js';
import {
    createTableHandler,
    getTablesHandler,
    updateTableHandler,
} from './table.controller.js';

const router: Router = Router();

// POST /api/v1/restaurant/tables
router.post('/', validateRequest(createTableSchema), createTableHandler);

// GET /api/v1/restaurant/tables?outletId=123
router.get('/', getTablesHandler);

// PUT /api/v1/restaurant/tables/:id
router.put(
    '/:id',
    validateRequest(tableIdParamsSchema, 'params'),
    validateRequest(updateTableSchema),
    updateTableHandler
);

export default router;
