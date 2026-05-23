import type { Request, Response } from 'express';
import * as galleryService from './gallery.service';
import type { CreateGalleryBody, GalleryListQueryParams, UpdateGalleryBody } from './gallery.validation';
import { GalleryType } from './gallery.interface';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

export const createGallery = async (req: Request, res: Response) => {
    try {
        if (!req.user?.id) {
            return errorResponse({ res, statusCode: 401, message: 'Authentication required' });
        }

        const gallery = await galleryService.createGallery(
            req.body as CreateGalleryBody,
            req.user.id
        );

        return successResponse(res, {
            statusCode: 201,
            message: 'Gallery item created successfully',
            data: gallery,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getGalleries = async (req: Request, res: Response) => {
    try {
        const galleries = await galleryService.getGalleries(req.query as unknown as GalleryListQueryParams);

        return successResponse(res, {
            message: 'Gallery items fetched successfully',
            data: galleries.items,
            meta: {
                page: galleries.pagination.page,
                limit: galleries.pagination.limit,
                total: galleries.pagination.total,
                totalPage: galleries.pagination.pages,
            },
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getGalleryById = async (req: Request, res: Response) => {
    try {
        const gallery = await galleryService.getGalleryById(req.params.id as string);

        return successResponse(res, {
            message: 'Gallery item fetched successfully',
            data: gallery,
        });
    } catch (error: any) {
        const statusCode = error.message === 'Gallery not found' ? 404 : 400;
        return errorResponse({ res, statusCode, message: error.message });
    }
};

export const updateGallery = async (req: Request, res: Response) => {
    try {
        const gallery = await galleryService.updateGallery(
            req.params.id as string,
            req.body as UpdateGalleryBody
        );

        return successResponse(res, {
            message: 'Gallery item updated successfully',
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
            message: 'Gallery item deleted successfully',
            data: { id: deleted.id, publicId: deleted.publicId },
        });
    } catch (error: any) {
        const statusCode = error.message === 'Gallery not found' ? 404 : 400;
        return errorResponse({ res, statusCode, message: error.message });
    }
};

export const getGalleriesByType = async (req: Request, res: Response) => {
    try {
        const { hotelId, type, limit } = req.query;

        if (!hotelId || !type) {
            return errorResponse({
                res,
                statusCode: 400,
                message: 'hotelId and type are required',
            });
        }

        const galleries = await galleryService.getGalleriesByType(
            hotelId as string,
            type as GalleryType,
            limit ? parseInt(limit as string) : undefined
        );

        return successResponse(res, {
            message: 'Gallery items by type fetched successfully',
            data: galleries,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
