import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createOrderSchema,
    updateOrderStatusSchema,
    updateOrderItemStatusSchema,
    orderIdParamsSchema,
} from './order.validation';
import {
    createOrderHandler,
    getOrdersHandler,
    getOrderByIdHandler,
    updateOrderStatusHandler,
    updateOrderItemStatusHandler,
} from './order.controller';

const router: Router = express.Router();

// Orders
router.post('/', validateRequest(createOrderSchema), createOrderHandler);
router.get('/', getOrdersHandler);
router.get('/:id', validateRequest({ params: orderIdParamsSchema }), getOrderByIdHandler);
router.patch('/:id/status', validateRequest({ params: orderIdParamsSchema, body: updateOrderStatusSchema }), updateOrderStatusHandler);

// Order Items
router.patch('/items/:id/status', validateRequest({ params: orderIdParamsSchema, body: updateOrderItemStatusSchema }), updateOrderItemStatusHandler);

export default router;
