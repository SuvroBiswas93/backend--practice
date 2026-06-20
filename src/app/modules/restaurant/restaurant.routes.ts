import { Router } from 'express';
import tableRouter from './table/table.routes.js';
import menuCategoryRouter from './menu-category/menu-category.routes.js';
import menuItemRouter from './menu-item/menu-item.routes.js';
import orderRouter from './order/order.routes.js';
import orderItemRouter from './order-item/order-item.routes.js';
import reservationRouter from './reservation/reservation.routes.js';
import billingRouter from './billing/billing.routes.js';

import { enforceHotelScope } from '@/app/middleware';

const router: Router = Router();

router.use(enforceHotelScope);

router.use('/tables', tableRouter);
router.use('/', menuCategoryRouter);
router.use('/', menuItemRouter);
router.use('/orders/items', orderItemRouter);
router.use('/orders', orderRouter);
router.use('/reservations', reservationRouter);
router.use('/billing', billingRouter);

export default router;
