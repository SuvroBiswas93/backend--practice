import { prisma } from '@/lib/prisma';
import { AppError } from '@utils';
import type { CreateInvoiceInput, CreatePaymentInput, UpdatePaymentInput } from './billing.interface';

const generateInvoiceNumber = (): string => {
    const now = new Date();
    const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `INV-${datePart}-${randomPart}`;
};

const assertOrderBelongsToHotel = async (orderId: string, hotelId: string | null) => {
    if (!hotelId) {
        const order = await prisma.restaurantOrder.findUnique({
            where: { id: orderId },
            select: { id: true },
        });
        if (!order) {
            throw new AppError(404, 'Order not found');
        }
        return order;
    }

    const order = await prisma.restaurantOrder.findFirst({
        where: { id: orderId, hotelId },
        select: { id: true },
    });
    if (!order) {
        throw new AppError(404, 'Order not found');
    }
    return order;
};

const assertInvoiceBelongsToHotel = async (invoiceId: string, hotelId: string | null) => {
    const invoice = await prisma.restaurantInvoice.findUnique({
        where: { id: invoiceId },
        select: { order: { select: { hotelId: true } } },
    });
    if (!invoice) {
        throw new AppError(404, 'Invoice not found');
    }
    if (hotelId && invoice.order.hotelId !== hotelId) {
        throw new AppError(404, 'Invoice not found');
    }
    return invoice;
};

const assertPaymentBelongsToHotel = async (paymentId: string, hotelId: string | null) => {
    const payment = await prisma.restaurantPayment.findUnique({
        where: { id: paymentId },
        select: { invoice: { include: { order: { select: { hotelId: true } } } } },
    });
    if (!payment) {
        throw new AppError(404, 'Payment not found');
    }
    if (hotelId && payment.invoice.order.hotelId !== hotelId) {
        throw new AppError(404, 'Payment not found');
    }
    return payment;
};

export const createInvoice = async (hotelId: string, data: CreateInvoiceInput) => {
    await assertOrderBelongsToHotel(data.orderId, hotelId);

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

    if (!order) throw new AppError(404, 'Order not found');

    const subtotal = order.orderItems.reduce((sum, item) => {
        return sum + item.quantity * Number(item.unitPrice || item.menuItem.price);
    }, 0);

    const taxAmount = 0;
    const discountAmount = 0;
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

export const getInvoices = async (hotelId: string | null, filters: { status?: string; date?: string }) => {
    const where: any = {
        ...(hotelId && { order: { hotelId } }),
    };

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

export const getInvoicesByOrder = async (hotelId: string | null, orderId: string) => {
    await assertOrderBelongsToHotel(orderId, hotelId);

    return prisma.restaurantInvoice.findMany({
        where: { orderId },
        include: { payments: true },
    });
};

export const getInvoiceById = async (invoiceId: string, hotelId: string | null) => {
    await assertInvoiceBelongsToHotel(invoiceId, hotelId);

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

export const createPayment = async (hotelId: string, createdByUserId: string, data: CreatePaymentInput) => {
    await assertInvoiceBelongsToHotel(data.invoiceId, hotelId);

    const invoice = await prisma.restaurantInvoice.findUnique({
        where: { id: data.invoiceId },
        include: { payments: true },
    });

    if (!invoice) throw new AppError(404, 'Invoice not found');

    const paymentAmount = Number(data.amount);

    const payment = await prisma.restaurantPayment.create({
        data: {
            invoiceId: data.invoiceId,
            paymentMethod: data.paymentMethod as any,
            amount: paymentAmount,
            createdByUserId,
        },
    });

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

export const updatePayment = async (paymentId: string, hotelId: string, data: UpdatePaymentInput) => {
    await assertPaymentBelongsToHotel(paymentId, hotelId);

    const payment = await prisma.restaurantPayment.findUnique({
        where: { id: paymentId },
        include: { invoice: { include: { payments: true } } },
    });

    if (!payment) throw new AppError(404, 'Payment not found');

    const updated = await prisma.restaurantPayment.update({
        where: { id: paymentId },
        data: {
            ...(data.paymentMethod && { paymentMethod: data.paymentMethod as any }),
            ...(data.amount && { amount: Number(data.amount) }),
        },
    });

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
