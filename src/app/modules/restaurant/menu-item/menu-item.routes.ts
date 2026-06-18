import { validateRequest, requirePermission } from '@/app/middleware';
import { Router } from 'express';
import { createMenuItemHandler, getMenuItemsHandler, updateMenuItemHandler, deleteMenuItemHandler } from './menu-item.controller.js';
import { createMenuItemSchema, updateMenuItemSchema, itemIdParamsSchema } from './menu-item.validation.js';
import { uploadMenuItemImage } from './menu-item.constants.js';

const router: Router = Router();

router.post('/menu-items', requirePermission('menu:create'), uploadMenuItemImage.single('image'), validateRequest(createMenuItemSchema), createMenuItemHandler);

router.get('/menu-items', requirePermission('menu:read'), getMenuItemsHandler);

router.patch('/menu-items/:id', requirePermission('menu:update'), uploadMenuItemImage.single('image'), validateRequest({ params: itemIdParamsSchema, body: updateMenuItemSchema }), updateMenuItemHandler);

router.delete('/menu-items/:id', requirePermission('menu:delete'), validateRequest({ params: itemIdParamsSchema }), deleteMenuItemHandler);

export default router;
