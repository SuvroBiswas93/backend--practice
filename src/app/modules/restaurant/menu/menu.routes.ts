import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createMenuCategorySchema,
    getMenuCategoriesParamsSchema,
    createMenuItemSchema,
    updateMenuItemSchema,
    itemIdParamsSchema,
} from './menu.validation.js';
import {
    createMenuCategoryHandler,
    getMenuCategoriesHandler,
    createMenuItemHandler,
    getMenuItemsHandler,
    updateMenuItemHandler,
} from './menu.controller.js';

const router: Router = Router();

// --- Categories ---
// POST /api/v1/restaurant/outlets/:outletId/categories
router.post(
    '/outlets/:outletId/categories',
    validateRequest(createMenuCategorySchema),
    createMenuCategoryHandler
);

// GET /api/v1/restaurant/outlets/:outletId/categories
router.get(
    '/outlets/:outletId/categories',
    validateRequest(getMenuCategoriesParamsSchema, 'params'),
    getMenuCategoriesHandler
);

// --- Items ---
// POST /api/v1/restaurant/menu-items
router.post('/menu-items', validateRequest(createMenuItemSchema), createMenuItemHandler);

// GET /api/v1/restaurant/menu-items?categoryId=123
router.get('/menu-items', getMenuItemsHandler);

// PUT /api/v1/restaurant/menu-items/:id
router.put(
    '/menu-items/:id',
    validateRequest(itemIdParamsSchema, 'params'),
    validateRequest(updateMenuItemSchema),
    updateMenuItemHandler
);

export default router;
