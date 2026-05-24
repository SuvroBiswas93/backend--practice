import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createIngredientSchema,
    createStockLocationSchema,
    createSupplierSchema,
    updateSupplierSchema,
    createPurchaseSchema,
    outletIdParamsSchema,
    idParamsSchema,
} from './inventory.validation';
import {
    createIngredientHandler,
    getIngredientsByOutletHandler,
    createStockLocationHandler,
    getStockLocationsByOutletHandler,
    createSupplierHandler,
    getSuppliersByOutletHandler,
    updateSupplierHandler,
    createPurchaseHandler,
    getPurchasesByOutletHandler,
} from './inventory.controller';

const router: Router = express.Router();

// Ingredients
router.post('/ingredients', validateRequest(createIngredientSchema), createIngredientHandler);
router.get('/ingredients/outlet/:outletId', validateRequest(outletIdParamsSchema, 'params'), getIngredientsByOutletHandler);

// Stock Locations
router.post('/stock-locations', validateRequest(createStockLocationSchema), createStockLocationHandler);
router.get('/stock-locations/outlet/:outletId', validateRequest(outletIdParamsSchema, 'params'), getStockLocationsByOutletHandler);

// Suppliers
router.post('/suppliers', validateRequest(createSupplierSchema), createSupplierHandler);
router.get('/suppliers/outlet/:outletId', validateRequest(outletIdParamsSchema, 'params'), getSuppliersByOutletHandler);
router.patch('/suppliers/:id', validateRequest(idParamsSchema, 'params'), validateRequest(updateSupplierSchema), updateSupplierHandler);

// Purchases
router.post('/purchases', validateRequest(createPurchaseSchema), createPurchaseHandler);
router.get('/purchases/outlet/:outletId', validateRequest(outletIdParamsSchema, 'params'), getPurchasesByOutletHandler);

export default router;
