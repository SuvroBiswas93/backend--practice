import { prisma } from '@/lib/prisma';
import type { CreateInvoiceInput, CreatePaymentInput, UpdatePaymentInput } from './billing.interface';

const generateInvoiceNumber = (): string => {
    const now = new Date();
    const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `INV-${datePart}-${randomPart}`;
};

export const createInvoice = async (data: CreateInvoiceInput) => {
    const order = await prisma.restaurantOrder.findUnique({
        where: { id: data.orderId },
        include: {
            orderItems: {
                include: {
                    menuItem: true,
                },
            },
        },
    });

    if (!order) throw new Error('Order not found');

    const subtotal = order.orderItems.reduce((sum, item) => {
        return sum + item.quantity * Number(item.unitPrice || item.menuItem.price);
    }, 0);

    const taxAmount = 0; // Default tax amount
    const discountAmount = 0; // Default discount amount
    const totalAmount = subtotal + taxAmount - discountAmount;

    return prisma.restaurantInvoice.create({
        data: {
            orderId: data.orderId,
            invoiceNumber: generateInvoiceNumber(),
            status: 'UNPAID',
            subtotal,
            taxAmount,
            discountAmount,
            totalAmount,
        },
    });
};

export const getInvoices = async (filters: { status?: string; date?: string }) => {
    const where: any = {};

    if (filters.status) {
        where.status = filters.status;
    }

    if (filters.date) {
        const start = new Date(filters.date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(filters.date);
        end.setHours(23, 59, 59, 999);
        where.createdAt = { gte: start, lte: end };
    }

    return prisma.restaurantInvoice.findMany({
        where,
        include: { payments: true },
        orderBy: { createdAt: 'desc' },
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
                    orderItems: {
                        include: {
                            menuItem: true,
                        },
                    },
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

    const paymentAmount = Number(data.amount);

    const payment = await prisma.restaurantPayment.create({
        data: {
            invoiceId: data.invoiceId,
            paymentMethod: data.paymentMethod as any,
            amount: paymentAmount,
            createdByUserId,
        },
    });

    // Update invoice status based on total payments
    const totalPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0) + paymentAmount;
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

export const updatePayment = async (paymentId: string, data: UpdatePaymentInput) => {
    const payment = await prisma.restaurantPayment.findUnique({
        where: { id: paymentId },
        include: { invoice: { include: { payments: true } } },
    });

    if (!payment) throw new Error('Payment not found');

    const updated = await prisma.restaurantPayment.update({
        where: { id: paymentId },
        data: {
            ...(data.paymentMethod && { paymentMethod: data.paymentMethod as any }),
            ...(data.amount && { amount: Number(data.amount) }),
        },
    });

    // Recalculate invoice status based on all payments after update
    const newAmount = data.amount ? Number(data.amount) : Number(payment.amount);
    const otherPaymentsTotal = payment.invoice.payments.filter((p) => p.id !== paymentId).reduce((sum, p) => sum + Number(p.amount), 0);

    const totalPaid = otherPaymentsTotal + newAmount;
    const invoiceTotal = Number(payment.invoice.totalAmount);

    let newStatus: string;
    if (totalPaid >= invoiceTotal) {
        newStatus = 'PAID';
    } else if (totalPaid > 0) {
        newStatus = 'PARTIALLY_PAID';
    } else {
        newStatus = 'UNPAID';
    }

    await prisma.restaurantInvoice.update({
        where: { id: payment.invoiceId },
        data: { status: newStatus as any },
    });

    return updated;
};
