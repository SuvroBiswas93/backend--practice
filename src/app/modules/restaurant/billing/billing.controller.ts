import type { Request, Response } from 'express';
import { createInvoice, getInvoicesByOrder, getInvoiceById, createPayment } from './billing.service';
import type { CreateInvoiceInput, CreatePaymentInput } from './billing.interface';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

const getUserId = (req: Request): string => {
    return (req as any).user?.id || 'mock-user-123';
};

export const createInvoiceHandler = async (req: Request, res: Response) => {
    try {
        const invoice = await createInvoice(req.body as CreateInvoiceInput);

        return successResponse(res, {
            statusCode: 201,
            message: 'Invoice created successfully',
            data: invoice,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getInvoicesByOrderHandler = async (req: Request, res: Response) => {
    try {
        const invoices = await getInvoicesByOrder(req.params.orderId as string);

        return successResponse(res, {
            message: 'Invoices fetched successfully',
            data: invoices,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getInvoiceByIdHandler = async (req: Request, res: Response) => {
    try {
        const invoice = await getInvoiceById(req.params.id as string);

        if (!invoice) {
            return errorResponse({ res, statusCode: 404, message: 'Invoice not found' });
        }

        return successResponse(res, {
            message: 'Invoice fetched successfully',
            data: invoice,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const createPaymentHandler = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        const payment = await createPayment(userId, req.body as CreatePaymentInput);

        return successResponse(res, {
            statusCode: 201,
            message: 'Payment recorded successfully',
            data: payment,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
