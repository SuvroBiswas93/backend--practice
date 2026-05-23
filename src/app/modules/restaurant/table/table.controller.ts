import type { Request, Response } from 'express';
import { type CreateTableInput, type UpdateTableInput } from './table.interface';
import { createTable, getTablesByOutlet, updateTable } from './table.service';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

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
        const { outletId } = req.query;
        if (!outletId) {
            return errorResponse({ res, message: 'outletId query param is required' });
        }

        const tables = await getTablesByOutlet(outletId as string);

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
