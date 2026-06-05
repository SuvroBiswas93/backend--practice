import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils';
import type { Request, Response } from 'express';
import { type CreateTableInput, type UpdateTableInput } from './table.interface';
import { createTable, getTables, updateTable, deleteTable } from './table.service';

export const createTableHandler = async (req: Request, res: Response) => {
    try {
        const table = await createTable(req.body as CreateTableInput);

        return successResponse(res, {
            statusCode: 201,
            message: 'Dining table created successfully',
            data: table,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getTablesHandler = async (req: Request, res: Response) => {
    try {
        const tables = await getTables();

        return successResponse(res, {
            message: 'Tables fetched successfully',
            data: tables,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateTableHandler = async (req: Request, res: Response) => {
    try {
        const table = await updateTable(req.params.id as string, req.body as UpdateTableInput);

        return successResponse(res, {
            message: 'Table updated successfully',
            data: table,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const deleteTableHandler = async (req: Request, res: Response) => {
    try {
        const table = await deleteTable(req.params.id as string);

        return successResponse(res, {
            message: 'Table deleted successfully',
            data: table,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

