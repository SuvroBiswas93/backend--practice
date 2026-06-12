import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createCurrency, deleteCurrency, getCurrencyById, getCurrencies, updateCurrency } from './currency.controller';
import { createCurrencySchema, currencyIdSchema, currencyListQuerySchema, updateCurrencySchema } from './currency.validation';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.get('/', requirePermission('reservation:read'), validateRequest({ query: currencyListQuerySchema }), getCurrencies);
router.get('/:id', requirePermission('reservation:read'), validateRequest({ params: currencyIdSchema }), getCurrencyById);
router.post('/', requirePermission('reservation:create'), validateRequest({ body: createCurrencySchema }), createCurrency);
router.patch('/:id', requirePermission('reservation:update'), validateRequest({ params: currencyIdSchema, body: updateCurrencySchema }), updateCurrency);
router.delete('/:id', requirePermission('reservation:delete'), validateRequest({ params: currencyIdSchema }), deleteCurrency);

export default router;
