import { prisma } from '@/lib/prisma';
import type { CreateInvoiceInput, CreatePaymentInput } from './billing.interface';

const generateInvoiceNumber = (): string => {
    const now = new Date();
    const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `INV-${datePart}-${randomPart}`;
};

export const createInvoice = async (data: CreateInvoiceInput) => {
    const order = await prisma.restaurantOrder.findUnique({
        where: { id: data.orderId },
    });

    if (!order) throw new Error('Order not found');

    return prisma.restaurantInvoice.create({
        data: {
            orderId: data.orderId,
            invoiceNumber: generateInvoiceNumber(),
            status: 'UNPAID',
            totalAmount: order.totalAmount,
        },
    });
};

export const getInvoicesByOrder = async (orderId: string) => {
    return prisma.restaurantInvoice.findMany({
        where: { orderId },
        include: { payments: true },
    });
};

export const getInvoiceById = async (invoiceId: string) => {
    return prisma.restaurantInvoice.findUnique({
        where: { id: invoiceId },
        include: {
            payments: true,
            order: {
                select: {
                    orderNumber: true,
                    totalAmount: true,
                    orderItems: true,
                },
            },
        },
    });
};

export const createPayment = async (createdByUserId: string, data: CreatePaymentInput) => {
    const invoice = await prisma.restaurantInvoice.findUnique({
        where: { id: data.invoiceId },
        include: { payments: true },
    });

    if (!invoice) throw new Error('Invoice not found');

    const payment = await prisma.restaurantPayment.create({
        data: {
            invoiceId: data.invoiceId,
            paymentMethod: data.paymentMethod as any,
            amount: data.amount,
            providerReference: data.providerReference ?? null,
            createdByUserId,
        },
    });

    // Update invoice status based on total payments
    const totalPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0) + data.amount;
    const invoiceTotal = Number(invoice.totalAmount);

    let newStatus: string;
    if (totalPaid >= invoiceTotal) {
        newStatus = 'PAID';
    } else if (totalPaid > 0) {
        newStatus = 'PARTIALLY_PAID';
    } else {
        newStatus = 'UNPAID';
    }

    await prisma.restaurantInvoice.update({
        where: { id: data.invoiceId },
        data: { status: newStatus as any },
    });

    return payment;
};
