import { Router } from 'express';
import outletRouter from './outlet/outlet.routes.js';
import tableRouter from './table/table.routes.js';
import menuRouter from './menu/menu.routes.js';

const router: Router = Router();

router.use('/outlets', outletRouter);
router.use('/tables', tableRouter);
router.use('/', menuRouter); // Menu routes already have specific base paths like /outlets/:outletId/categories and /menu-items

export default router;
