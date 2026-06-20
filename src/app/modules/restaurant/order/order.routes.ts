import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createOrderSchema, orderIdParamsSchema, orderItemIdParamsSchema, updateOrderItemStatusSchema, updateOrderStatusSchema } from './order.validation';
import { createOrderHandler, deleteOrderHandler, getOrderByIdHandler, getOrdersHandler, updateOrderItemStatusHandler, updateOrderStatusHandler } from './order.controller';

const router: Router = express.Router();

router.post('/', validateRequest(createOrderSchema), createOrderHandler);
router.get('/', getOrdersHandler);
router.get('/:id', validateRequest({ params: orderIdParamsSchema }), getOrderByIdHandler);
router.patch('/:id/status', validateRequest({ params: orderIdParamsSchema, body: updateOrderStatusSchema }), updateOrderStatusHandler);
router.patch('/items/:itemId/status', validateRequest({ params: orderItemIdParamsSchema, body: updateOrderItemStatusSchema }), updateOrderItemStatusHandler);
router.delete('/:id', validateRequest({ params: orderIdParamsSchema }), deleteOrderHandler);

export default router;
