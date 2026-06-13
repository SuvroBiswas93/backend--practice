import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createOrderSchema, updateOrderStatusSchema, orderIdParamsSchema } from './order.validation';
import { createOrderHandler, getOrdersHandler, getOrderByIdHandler, updateOrderStatusHandler } from './order.controller';

const router: Router = express.Router();

router.post('/', validateRequest(createOrderSchema), createOrderHandler);
router.get('/', getOrdersHandler);
router.get('/:id', validateRequest({ params: orderIdParamsSchema }), getOrderByIdHandler);
router.patch('/:id/status', validateRequest({ params: orderIdParamsSchema, body: updateOrderStatusSchema }), updateOrderStatusHandler);

export default router;
