import type { Request, Response } from 'express';
import { type CreateTableInput, type UpdateTableInput } from './table.interface';
import { createTable, getTablesByOutlet, updateTable } from './table.service';
import logger from '@config/winston.config';

export const createTableHandler = async (req: Request, res: Response) => {
    try {
        const table = await createTable(req.body as CreateTableInput);

        res.status(201).json({ success: true, data: table });
    } catch (error) {
        logger.error('Failed to create dining table', error);
        res.status(400).json({ success: false, message: 'Failed to create table', error });
    }
};

export const getTablesHandler = async (req: Request, res: Response) => {
    try {
        const { outletId } = req.query;
        if (!outletId) {
            return res.status(400).json({ success: false, message: 'outletId query param is required' });
        }

        const tables = await getTablesByOutlet(outletId as string);

        res.status(200).json({ success: true, data: tables });
    } catch (error) {
        logger.error('Failed to fetch tables', error);
        res.status(400).json({ success: false, message: 'Failed to fetch tables', error });
    }
};

export const updateTableHandler = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const table = await updateTable(id as string, req.body as UpdateTableInput);

        res.status(200).json({ success: true, data: table });
    } catch (error: any) {
        logger.error('Failed to update table', error);
        res.status(400).json({ success: false, message: error.message });
    }
};
