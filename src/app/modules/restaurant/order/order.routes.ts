import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createOrderSchema,
    updateOrderStatusSchema,
    updateOrderItemStatusSchema,
    updateKitchenTicketStatusSchema,
    orderIdParamsSchema,
    outletIdParamsSchema,
} from './order.validation';
import {
    createOrderHandler,
    getOrdersByOutletHandler,
    getOrderByIdHandler,
    updateOrderStatusHandler,
    updateOrderItemStatusHandler,
    getKitchenTicketsHandler,
    updateKitchenTicketStatusHandler,
} from './order.controller';

const router: Router = express.Router();

// Orders
router.post('/', validateRequest(createOrderSchema), createOrderHandler);
router.get('/outlet/:outletId', validateRequest({ params: outletIdParamsSchema }), getOrdersByOutletHandler);
router.get('/:id', validateRequest({ params: orderIdParamsSchema }), getOrderByIdHandler);
router.patch('/:id/status', validateRequest({ params: orderIdParamsSchema, body: updateOrderStatusSchema }), updateOrderStatusHandler);

// Order Items
router.patch('/items/:id/status', validateRequest({ params: orderIdParamsSchema, body: updateOrderItemStatusSchema }), updateOrderItemStatusHandler);

// Kitchen Tickets
router.get('/kitchen/:outletId', validateRequest({ params: outletIdParamsSchema }), getKitchenTicketsHandler);
router.patch('/kitchen/:id/status', validateRequest({ params: orderIdParamsSchema, body: updateKitchenTicketStatusSchema }), updateKitchenTicketStatusHandler);

export default router;
