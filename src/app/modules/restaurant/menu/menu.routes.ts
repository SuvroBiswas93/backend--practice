import { validateRequest } from '@/app/middleware/zodValidation';
import { Router } from 'express';
import { createMenuCategoryHandler, createMenuItemHandler, getMenuCategoriesHandler, getMenuItemsHandler, updateMenuItemHandler } from './menu.controller.js';
import { createMenuCategorySchema, createMenuItemSchema, itemIdParamsSchema, updateMenuItemSchema } from './menu.validation.js';

const router: Router = Router();

// --- Categories ---
// POST /api/v1/restaurant/categories
router.post('/categories', validateRequest(createMenuCategorySchema), createMenuCategoryHandler);

// GET /api/v1/restaurant/categories
router.get('/categories', getMenuCategoriesHandler);

// --- Items ---
// POST /api/v1/restaurant/menu-items
router.post('/menu-items', validateRequest(createMenuItemSchema), createMenuItemHandler);

// GET /api/v1/restaurant/menu-items?categoryId=123
router.get('/menu-items', getMenuItemsHandler);

// PUT /api/v1/restaurant/menu-items/:id
router.put('/menu-items/:id', validateRequest({ params: itemIdParamsSchema, body: updateMenuItemSchema }), updateMenuItemHandler);

export default router;
