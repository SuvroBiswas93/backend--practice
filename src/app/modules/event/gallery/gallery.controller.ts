import { successResponse } from '@/app/utils/successResponse';
import type { Request, Response } from 'express';
import * as galleryService from './gallery.service';
import type { CreateGalleryBody, GalleryListQueryParams, UpdateGalleryBody } from './gallery.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';
import { AppError } from '@utils';

export const createGallery = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const gallery = await galleryService.createGallery(hotelId, req.body as CreateGalleryBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event gallery item created successfully',
        data: gallery,
    });
});

export const getGalleries = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const galleries = await galleryService.getGalleries(hotelId, req.query as GalleryListQueryParams);

    return successResponse(res, {
        message: 'Event gallery items fetched successfully',
        data: galleries,
    });
});

export const getGalleryById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const gallery = await galleryService.getGalleryById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event gallery item fetched successfully',
        data: gallery,
    });
});

export const updateGallery = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const gallery = await galleryService.updateGallery(req.params.id as string, hotelId, req.body as UpdateGalleryBody);

    return successResponse(res, {
        message: 'Event gallery item updated successfully',
        data: gallery,
    });
});

export const deleteGallery = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const deleted = await galleryService.deleteGallery(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event gallery item deleted successfully',
        data: deleted,
    });
});
