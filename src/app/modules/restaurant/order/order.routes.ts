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
router.get('/outlet/:outletId', validateRequest(outletIdParamsSchema, 'params'), getOrdersByOutletHandler);
router.get('/:id', validateRequest(orderIdParamsSchema, 'params'), getOrderByIdHandler);
router.patch('/:id/status', validateRequest(orderIdParamsSchema, 'params'), validateRequest(updateOrderStatusSchema), updateOrderStatusHandler);

// Order Items
router.patch('/items/:id/status', validateRequest(orderIdParamsSchema, 'params'), validateRequest(updateOrderItemStatusSchema), updateOrderItemStatusHandler);

// Kitchen Tickets
router.get('/kitchen/:outletId', validateRequest(outletIdParamsSchema, 'params'), getKitchenTicketsHandler);
router.patch('/kitchen/:id/status', validateRequest(orderIdParamsSchema, 'params'), validateRequest(updateKitchenTicketStatusSchema), updateKitchenTicketStatusHandler);

export default router;
