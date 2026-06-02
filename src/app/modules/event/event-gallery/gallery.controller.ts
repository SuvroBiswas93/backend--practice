import type { Request, Response } from 'express';
import * as galleryService from './gallery.service';
import type { CreateGalleryBody, GalleryListQueryParams, UpdateGalleryBody } from './gallery.validation';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

export const createGallery = async (req: Request, res: Response) => {
    try {
        const gallery = await galleryService.createGallery(req.body as CreateGalleryBody);

        return successResponse(res, {
            statusCode: 201,
            message: 'Event gallery item created successfully',
            data: gallery,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getGalleries = async (req: Request, res: Response) => {
    try {
        const galleries = await galleryService.getGalleries(req.query as GalleryListQueryParams);

        return successResponse(res, {
            message: 'Event gallery items fetched successfully',
            data: galleries,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getGalleryById = async (req: Request, res: Response) => {
    try {
        const gallery = await galleryService.getGalleryById(req.params.id as string);

        return successResponse(res, {
            message: 'Event gallery item fetched successfully',
            data: gallery,
        });
    } catch (error: any) {
        const statusCode = error.message === 'Gallery not found' ? 404 : 400;
        return errorResponse({ res, statusCode, message: error.message });
    }
};

export const updateGallery = async (req: Request, res: Response) => {
    try {
        const gallery = await galleryService.updateGallery(req.params.id as string, req.body as UpdateGalleryBody);

        return successResponse(res, {
            message: 'Event gallery item updated successfully',
            data: gallery,
        });
    } catch (error: any) {
        const statusCode = error.message === 'Gallery not found' ? 404 : 400;
        return errorResponse({ res, statusCode, message: error.message });
    }
};

export const deleteGallery = async (req: Request, res: Response) => {
    try {
        const deleted = await galleryService.deleteGallery(req.params.id as string);

        return successResponse(res, {
            message: 'Event gallery item deleted successfully',
            data: deleted,
        });
    } catch (error: any) {
        const statusCode = error.message === 'Gallery not found' ? 404 : 400;
        return errorResponse({ res, statusCode, message: error.message });
    }
};
