import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { type CreateTableInput, type UpdateTableInput } from './table.interface';
import { createTable, getTables, updateTable, deleteTable } from './table.service';

export const createTableHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const table = await createTable(hotelId, req.body as CreateTableInput);

    return successResponse(res, {
        statusCode: 201,
        message: 'Dining table created successfully',
        data: table,
    });
});

export const getTablesHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const tables = await getTables(hotelId);

    return successResponse(res, {
        message: 'Tables fetched successfully',
        data: tables,
    });
});

export const updateTableHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const table = await updateTable(req.params.id as string, hotelId, req.body as UpdateTableInput);

    return successResponse(res, {
        message: 'Table updated successfully',
        data: table,
    });
});

export const deleteTableHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const table = await deleteTable(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Table deleted successfully',
        data: table,
    });
});
