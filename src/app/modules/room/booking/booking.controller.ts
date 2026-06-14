import type { Request, Response } from 'express';
import type { CreateReservationBody } from './booking.validation';
import * as s from './booking.service';
import { asyncHandler, successResponse } from '@/app/utils';

// ─── POST /rooms/reserve ─────────────────────────────────────────────────────

export const createReservationHandler = asyncHandler(async (req, res) => {
    const result = await s.createReservation(req.body as CreateReservationBody);
    return successResponse(res, { statusCode: 201, message: 'Reservation created. Please proceed to payment.', data: result });
});

// ─── POST /rooms/reserve/:id/init ────────────────────────────────────────────

export const initReservationPaymentHandler = asyncHandler(async (req, res) => {
    const result = await s.initReservationPayment(req.params.id as string);
    return successResponse(res, { message: 'Payment gateway URL generated', data: result });
});

// ─── DELETE /rooms/reserve/:id ───────────────────────────────────────────────

export const cancelReservationHandler = asyncHandler(async (req, res) => {
    await s.cancelReservation(req.params.id as string);
    return successResponse(res, { message: 'Reservation cancelled and room released' });
});
