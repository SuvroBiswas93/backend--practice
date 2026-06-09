import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createInvoiceSchema, createPaymentSchema, updatePaymentSchema, paymentIdParamsSchema, invoiceIdParamsSchema, orderIdParamsSchema } from './billing.validation';
import { createInvoiceHandler, getInvoicesByOrderHandler, getInvoiceByIdHandler, createPaymentHandler, updatePaymentHandler } from './billing.controller';

const router: Router = express.Router();

router.post('/invoices', validateRequest(createInvoiceSchema), createInvoiceHandler);
router.get('/invoices/order/:orderId', validateRequest({ params: orderIdParamsSchema }), getInvoicesByOrderHandler);
router.get('/invoices/:id', validateRequest({ params: invoiceIdParamsSchema }), getInvoiceByIdHandler);
router.post('/payments', validateRequest(createPaymentSchema), createPaymentHandler);
router.patch('/payments/:id', validateRequest({ params: paymentIdParamsSchema, body: updatePaymentSchema }), updatePaymentHandler);

export default router;
