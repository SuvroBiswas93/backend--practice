import { Router } from 'express';
import outletRouter from './outlet/outlet.routes.js';
import tableRouter from './table/table.routes.js';
import menuRouter from './menu/menu.routes.js';
import orderRouter from './order/order.routes.js';
import reservationRouter from './reservation/reservation.routes.js';
import billingRouter from './billing/billing.routes.js';
import inventoryRouter from './inventory/inventory.routes.js';

const router: Router = Router();

router.use('/outlets', outletRouter);
router.use('/tables', tableRouter);
router.use('/', menuRouter);
router.use('/orders', orderRouter);
router.use('/reservations', reservationRouter);
router.use('/billing', billingRouter);
router.use('/inventory', inventoryRouter);

export default router;
