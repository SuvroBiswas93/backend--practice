import type { Request, Response } from 'express';
import { type CreateMenuCategoryInput, type CreateMenuItemInput, type UpdateMenuItemInput } from './menu.interface';
import {
    createMenuCategory,
    getMenuCategories,
    createMenuItem,
    getMenuItemsByCategory,
    updateMenuItem,
} from './menu.service';
import logger from '@config/winston.config';

// Categories
export const createMenuCategoryHandler = async (req: Request, res: Response) => {
    try {
        const { outletId } = req.params;
        const category = await createMenuCategory(outletId as string, req.body as CreateMenuCategoryInput);

        res.status(201).json({ success: true, data: category });
    } catch (error) {
        logger.error('Failed to create menu category', error);
        res.status(400).json({ success: false, message: 'Failed to create menu category', error });
    }
};

export const getMenuCategoriesHandler = async (req: Request, res: Response) => {
    try {
        const { outletId } = req.params;
        const categories = await getMenuCategories(outletId as string);

        res.status(200).json({ success: true, data: categories });
    } catch (error) {
        logger.error('Failed to fetch menu categories', error);
        res.status(400).json({ success: false, message: 'Failed to fetch categories', error });
    }
};

// Menu Items
export const createMenuItemHandler = async (req: Request, res: Response) => {
    try {
        const item = await createMenuItem(req.body as CreateMenuItemInput);

        res.status(201).json({ success: true, data: item });
    } catch (error) {
        logger.error('Failed to create menu item', error);
        res.status(400).json({ success: false, message: 'Failed to create item', error });
    }
};

export const getMenuItemsHandler = async (req: Request, res: Response) => {
    try {
        const { categoryId } = req.query; // Filter by category
        
        if (!categoryId) {
            return res.status(400).json({ success: false, message: 'categoryId query param is required' });
        }

        const items = await getMenuItemsByCategory(categoryId as string);

        res.status(200).json({ success: true, data: items });
    } catch (error) {
        logger.error('Failed to fetch menu items', error);
        res.status(400).json({ success: false, message: 'Failed to fetch items', error });
    }
};

export const updateMenuItemHandler = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const item = await updateMenuItem(id as string, req.body as UpdateMenuItemInput);

        res.status(200).json({ success: true, data: item });
    } catch (error: any) {
        logger.error('Failed to update menu item', error);
        res.status(400).json({ success: false, message: error.message });
    }
};
