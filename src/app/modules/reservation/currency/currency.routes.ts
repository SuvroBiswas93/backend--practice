import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createCurrency, deleteCurrency, getCurrencyById, getCurrencies, updateCurrency } from './currency.controller';
import { createCurrencySchema, currencyIdSchema, currencyListQuerySchema, updateCurrencySchema } from './currency.validation';
import { reservationIdParamsSchema } from '../../restaurant/reservation/reservation.validation';

const router: Router = express.Router();

// GET  /currencies            → list with pagination + filters
router.get('/', validateRequest({ query: currencyListQuerySchema }), getCurrencies);

// GET  /currencies/:id        → single currency with full details
router.get('/:id', validateRequest({ params: currencyIdSchema }), getCurrencyById);

// POST /currencies             → create new currency
router.post('/', validateRequest({ body: createCurrencySchema }), createCurrency);

// PATCH /currencies/:id         → update currency fields
router.patch('/:id', validateRequest({ params: currencyIdSchema, body: updateCurrencySchema }), updateCurrency);

// DELETE /currencies/:id       → delete currency
router.delete('/:id', validateRequest({ params: currencyIdSchema }), deleteCurrency);


export default router;
