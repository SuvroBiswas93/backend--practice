import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { CreateInvoiceInput, CreatePaymentInput, UpdatePaymentInput } from './billing.interface';
import { createInvoice, createPayment, getInvoices, getInvoiceById, getInvoicesByOrder, updatePayment } from './billing.service';

const getUserId = (req: Request): string => {
    return (req as any).user?.id || 'mock-user-123';
};

export const createInvoiceHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const invoice = await createInvoice(hotelId, req.body as CreateInvoiceInput);

    return successResponse(res, {
        statusCode: 201,
        message: 'Invoice created successfully',
        data: invoice,
    });
});

export const getInvoicesHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const { status, date } = req.query;
    const invoices = await getInvoices(hotelId, {
        status: status as string | undefined,
        date: date as string | undefined,
    });

    return successResponse(res, {
        message: 'Invoices fetched successfully',
        data: invoices,
    });
});

export const getInvoicesByOrderHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const invoices = await getInvoicesByOrder(hotelId, req.params.orderId as string);

    return successResponse(res, {
        message: 'Invoices fetched successfully',
        data: invoices,
    });
});

export const getInvoiceByIdHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const invoice = await getInvoiceById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Invoice fetched successfully',
        data: invoice,
    });
});

export const createPaymentHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const userId = getUserId(req);
    const payment = await createPayment(hotelId, userId, req.body as CreatePaymentInput);

    return successResponse(res, {
        statusCode: 201,
        message: 'Payment recorded successfully',
        data: payment,
    });
});

export const updatePaymentHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const payment = await updatePayment(req.params.id as string, hotelId, req.body as UpdatePaymentInput);

    return successResponse(res, {
        message: 'Payment updated successfully',
        data: payment,
    });
});
