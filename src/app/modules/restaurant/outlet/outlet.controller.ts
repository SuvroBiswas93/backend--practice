import type { Request, Response } from 'express';
import { type CreateOutletInput, type UpdateOutletInput } from './outlet.interface';
import { createOutlet, getOutletsForList, getOutletById, updateOutlet, toggleOutletStatus } from './outlet.service';
import logger from '@config/winston.config';

// Extracts hotelId from the authenticated user's JWT payload.
const getHotelId = (req: Request): string => {
    return (req as any).user?.hotelId || 'mock-hotel-123';
};

export const createOutletHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const outlet = await createOutlet(hotelId, req.body as CreateOutletInput);

        res.status(201).json({
            success: true,
            message: 'Restaurant outlet created successfully',
            data: outlet,
        });
    } catch (error) {
        logger.error('Failed to create restaurant outlet', error);
        res.status(400).json({ success: false, message: 'Failed to create outlet', error });
    }
};

export const getAllOutletsHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const outlets = await getOutletsForList(hotelId);

        res.status(200).json({
            success: true,
            message: 'Restaurant outlets fetched successfully',
            data: outlets,
        });
    } catch (error) {
        logger.error('Failed to fetch restaurant outlets', error);
        res.status(400).json({ success: false, message: 'Failed to fetch outlets', error });
    }
};

export const getOutletByIdHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const { id } = req.params;
        const outlet = await getOutletById(hotelId, id as string);

        if (!outlet) {
            return res.status(404).json({ success: false, message: 'Outlet not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Outlet fetched successfully',
            data: outlet,
        });
    } catch (error) {
        logger.error('Failed to fetch outlet', error);
        res.status(400).json({ success: false, message: 'Failed to fetch outlet', error });
    }
};

export const updateOutletHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const { id } = req.params;
        const outlet = await updateOutlet(hotelId, id as string, req.body as UpdateOutletInput);

        res.status(200).json({ success: true, data: outlet });
    } catch (error: any) {
        logger.error('Failed to update outlet', error);
        res.status(400).json({ success: false, message: error.message });
    }
};

export const toggleOutletStatusHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const { id } = req.params;
        const { isActive } = req.body;

        const outlet = await toggleOutletStatus(hotelId, id as string, isActive as boolean);

        res.status(200).json({
            success: true,
            data: outlet,
        });
    } catch (error: any) {
        logger.error('Failed to toggle outlet status', error);
        res.status(400).json({ success: false, message: error.message });
    }
};
