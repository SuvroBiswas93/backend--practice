import { Router } from 'express';
import tableRouter from './table/table.routes.js';
import menuRouter from './menu/menu.routes.js';
import orderRouter from './order/order.routes.js';
import reservationRouter from './reservation/reservation.routes.js';
import billingRouter from './billing/billing.routes.js';

import { enforceHotelScope } from '@/app/middleware';

const router: Router = Router();

router.use(enforceHotelScope);

router.use('/tables', tableRouter);
router.use('/', menuRouter);
router.use('/orders', orderRouter);
router.use('/reservations', reservationRouter);
router.use('/billing', billingRouter);

export default router;
