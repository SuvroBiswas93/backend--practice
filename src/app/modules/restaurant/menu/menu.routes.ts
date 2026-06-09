import { validateRequest } from '@/app/middleware/zodValidation';
import { Router } from 'express';
import {
    createMenuCategoryHandler,
    createMenuItemHandler,
    getMenuCategoriesHandler,
    getMenuItemsHandler,
    updateMenuItemHandler,
    updateMenuCategoryHandler,
    deleteMenuCategoryHandler,
    deleteMenuItemHandler,
} from './menu.controller.js';
import { createMenuCategorySchema, createMenuItemSchema, itemIdParamsSchema, updateMenuItemSchema, updateMenuCategorySchema, categoryIdParamsSchema } from './menu.validation.js';
import { uploadMenuItemImage } from './menu.constants.js';

const router: Router = Router();

// --- Categories ---
// POST /api/v1/restaurants/categories
router.post('/categories', validateRequest(createMenuCategorySchema), createMenuCategoryHandler);

// GET /api/v1/restaurants/categories
router.get('/categories', getMenuCategoriesHandler);

// PATCH /api/v1/restaurants/categories/:id
router.patch('/categories/:id', validateRequest({ params: categoryIdParamsSchema, body: updateMenuCategorySchema }), updateMenuCategoryHandler);

// DELETE /api/v1/restaurants/categories/:id
router.delete('/categories/:id', validateRequest({ params: categoryIdParamsSchema }), deleteMenuCategoryHandler);

// --- Items ---
// POST /api/v1/restaurants/menu-items
router.post('/menu-items', uploadMenuItemImage.single('image'), createMenuItemHandler);

// GET /api/v1/restaurants/menu-items?categoryId=123
router.get('/menu-items', getMenuItemsHandler);

// PATCH /api/v1/restaurants/menu-items/:id
router.patch('/menu-items/:id', uploadMenuItemImage.single('image'), validateRequest({ params: itemIdParamsSchema }), updateMenuItemHandler);

// DELETE /api/v1/restaurants/menu-items/:id
router.delete('/menu-items/:id', validateRequest({ params: itemIdParamsSchema }), deleteMenuItemHandler);

export default router;
