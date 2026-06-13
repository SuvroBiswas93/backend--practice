import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils';
import type { Request, Response } from 'express';
import type { CreateInvoiceInput, CreatePaymentInput, UpdatePaymentInput } from './billing.interface';
import { createInvoice, createPayment, getInvoices, getInvoiceById, getInvoicesByOrder, updatePayment } from './billing.service';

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

export const getInvoicesHandler = async (req: Request, res: Response) => {
    try {
        const { status, date } = req.query;
        const invoices = await getInvoices({
            status: status as string | undefined,
            date: date as string | undefined,
        });

        return successResponse(res, {
            message: 'Invoices fetched successfully',
            data: invoices,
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

export const updatePaymentHandler = async (req: Request, res: Response) => {
    try {
        const payment = await updatePayment(req.params.id as string, req.body as UpdatePaymentInput);

        return successResponse(res, {
            message: 'Payment updated successfully',
            data: payment,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
