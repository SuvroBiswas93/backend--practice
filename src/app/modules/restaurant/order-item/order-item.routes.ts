import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createOrderItem, deleteOrderItem, getOrderItemById, getOrderItems, updateOrderItem } from './order-item.controller';
import { createOrderItemSchema, orderItemIdSchema, orderItemListQuerySchema, updateOrderItemSchema } from './order-item.validation';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.post('/', requirePermission('order-item:create'), validateRequest(createOrderItemSchema), createOrderItem);
router.get('/', requirePermission('order-item:read'), validateRequest({ query: orderItemListQuerySchema }), getOrderItems);
router.get('/:id', requirePermission('order-item:read'), validateRequest({ params: orderItemIdSchema }), getOrderItemById);
router.patch('/:id', requirePermission('order-item:update'), validateRequest({ params: orderItemIdSchema, body: updateOrderItemSchema }), updateOrderItem);
router.delete('/:id', requirePermission('order-item:delete'), validateRequest({ params: orderItemIdSchema }), deleteOrderItem);

export default router;
