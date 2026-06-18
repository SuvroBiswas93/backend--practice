import { validateRequest, requirePermission } from '@/app/middleware';
import { Router } from 'express';
import { createMenuCategoryHandler, getMenuCategoriesHandler, updateMenuCategoryHandler, deleteMenuCategoryHandler } from './menu-category.controller.js';
import { createMenuCategorySchema, updateMenuCategorySchema, categoryIdParamsSchema } from './menu-category.validation.js';

const router: Router = Router();

router.post('/categories', requirePermission('menu:create'), validateRequest(createMenuCategorySchema), createMenuCategoryHandler);

router.get('/categories', requirePermission('menu:read'), getMenuCategoriesHandler);

router.patch('/categories/:id', requirePermission('menu:update'), validateRequest({ params: categoryIdParamsSchema, body: updateMenuCategorySchema }), updateMenuCategoryHandler);

router.delete('/categories/:id', requirePermission('menu:delete'), validateRequest({ params: categoryIdParamsSchema }), deleteMenuCategoryHandler);

export default router;
