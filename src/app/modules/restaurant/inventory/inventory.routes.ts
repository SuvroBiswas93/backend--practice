import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import {
    createIngredientHandler,
    createPurchaseHandler,
    createStockLocationHandler,
    createSupplierHandler,
    getIngredientsByOutletHandler,
    getPurchasesByOutletHandler,
    getStockLocationsByOutletHandler,
    getSuppliersByOutletHandler,
    updateSupplierHandler,
} from './inventory.controller';
import {
    createIngredientSchema,
    createPurchaseSchema,
    createStockLocationSchema,
    createSupplierSchema,
    idParamsSchema,
    outletIdParamsSchema,
    updateSupplierSchema,
} from './inventory.validation';

const router: Router = express.Router();

// Ingredients
router.post('/ingredients', validateRequest(createIngredientSchema), createIngredientHandler);
router.get('/ingredients/outlet/:outletId', validateRequest({ params: outletIdParamsSchema }), getIngredientsByOutletHandler);

// Stock Locations
router.post('/stock-locations', validateRequest(createStockLocationSchema), createStockLocationHandler);
router.get('/stock-locations/outlet/:outletId', validateRequest({ params: outletIdParamsSchema }), getStockLocationsByOutletHandler);

// Suppliers
router.post('/suppliers', validateRequest(createSupplierSchema), createSupplierHandler);
router.get('/suppliers/outlet/:outletId', validateRequest({ params: outletIdParamsSchema }), getSuppliersByOutletHandler);
router.patch('/suppliers/:id', validateRequest({ params: idParamsSchema, body: updateSupplierSchema }), updateSupplierHandler);

// Purchases
router.post('/purchases', validateRequest(createPurchaseSchema), createPurchaseHandler);
router.get('/purchases/outlet/:outletId', validateRequest({ params: outletIdParamsSchema }), getPurchasesByOutletHandler);

export default router;
