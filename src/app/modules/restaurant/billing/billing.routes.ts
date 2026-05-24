import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createInvoiceSchema,
    createPaymentSchema,
    invoiceIdParamsSchema,
    orderIdParamsSchema,
} from './billing.validation';
import {
    createInvoiceHandler,
    getInvoicesByOrderHandler,
    getInvoiceByIdHandler,
    createPaymentHandler,
} from './billing.controller';

const router: Router = express.Router();

router.post('/invoices', validateRequest(createInvoiceSchema), createInvoiceHandler);
router.get('/invoices/order/:orderId', validateRequest(orderIdParamsSchema, 'params'), getInvoicesByOrderHandler);
router.get('/invoices/:id', validateRequest(invoiceIdParamsSchema, 'params'), getInvoiceByIdHandler);
router.post('/payments', validateRequest(createPaymentSchema), createPaymentHandler);

export default router;
