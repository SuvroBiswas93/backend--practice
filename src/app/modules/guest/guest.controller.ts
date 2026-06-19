import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { guestService } from './guest.service';
import type { CreateGuestBody, GuestListQueryParams, UpdateGuestBody } from './guest.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createGuest = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const guest = await guestService.createGuest(hotelId, req.body as CreateGuestBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Guest created successfully',
        data: guest,
    });
});

export const getGuests = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const guests = await guestService.getGuests(hotelId ?? null, req.query as GuestListQueryParams);

    return successResponse(res, {
        message: 'Guests fetched successfully',
        data: guests,
    });
});

export const getGuestById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const guest = await guestService.getGuestById(req.params.id as string, hotelId ?? null);

    if (!guest) {
        throw new AppError(404, 'Guest not found');
    }

    return successResponse(res, {
        message: 'Guest fetched successfully',
        data: guest,
    });
});

export const updateGuest = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const guest = await guestService.updateGuest(req.params.id as string, hotelId ?? null, req.body as UpdateGuestBody);

    return successResponse(res, {
        message: 'Guest updated successfully',
        data: guest,
    });
});

export const deleteGuest = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    await guestService.deleteGuest(req.params.id as string, hotelId ?? null);

    return successResponse(res, {
        message: 'Guest deleted successfully',
    });
});
