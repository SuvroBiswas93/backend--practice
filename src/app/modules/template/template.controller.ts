import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { snakeCase } from 'change-case';
import { templateFileSchema, templateUpdateBodySchema, type TemplateListQueryParams } from './template.validation';
import { templateService } from './template.service';

export const handleTemplateUpload = asyncHandler(async (req: Request, res: Response) => {
    const bodyResult = templateUpdateBodySchema.safeParse(req.body);
    if (!bodyResult.success) {
        throw new AppError(400, 'Invalid template data');
    }

    const file = req.file;
    if (!file) {
        throw new AppError(400, 'Template file is required');
    }

    const fileResult = templateFileSchema.safeParse({
        fileBuffer: file.buffer,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
    });

    if (!fileResult.success) {
        throw new AppError(400, 'Invalid template file');
    }

    const parsedData = 'templateData' in bodyResult.data
        ? bodyResult.data.templateData
        : bodyResult.data;

    const structurizedTemplateName = snakeCase(parsedData.templateName);

    const { originalName, mimeType, fileBuffer, size } = fileResult.data;

    const uploadResult = await templateService.uploadNewTemplate({
        fileBuffer,
        mimeType,
        originalName,
        templateName: structurizedTemplateName,
        size,
    });

    const { templateVersion, config, status } = parsedData;

    const newTemplateResult = await templateService.createNewTemplate({
        templateName: structurizedTemplateName,
        templateVersion,
        storagePath: uploadResult.publicUrl,
        config,
        status,
    });

    return successResponse(res, {
        statusCode: 201,
        message: 'Template uploaded successfully',
        data: {
            uploadResult,
            templateRecord: newTemplateResult,
        },
    });
});

export const handleTemplateUpdate = asyncHandler(async (req: Request, res: Response) => {
    const parsedId = templateUpdateBodySchema.safeParse(req.body);
    if (!parsedId.success) {
        throw new AppError(400, 'Invalid template ID');
    }

    const parsedTemplateData = templateUpdateBodySchema.safeParse(req.body);
    if (!parsedTemplateData.success) {
        throw new AppError(400, 'Invalid body data');
    }

    const templateData = 'templateData' in parsedTemplateData.data
        ? parsedTemplateData.data.templateData
        : parsedTemplateData.data;

    const updatedTemplate = await templateService.updateTemplateWithId(templateData, req.params.id as string);

    return successResponse(res, {
        message: 'Template updated successfully',
        data: updatedTemplate,
    });
});

export const getAllTemplates = asyncHandler(async (req: Request, res: Response) => {
    const {
        page = 1,
        limit = 20,
        status,
        templateName,
        search,
        includeDeleted = false,
        sortBy = 'createdAt',
        sortOrder = 'desc',
    } = req.query as unknown as TemplateListQueryParams;

    const { data, total } = await templateService.getAllTemplatesFromDB({
        page,
        limit,
        status,
        templateName,
        search,
        includeDeleted,
        sortBy,
        sortOrder,
    });

    return successResponse(res, {
        message: 'Templates fetched successfully',
        data,
        meta: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    });
});

export const handleTemplateDelete = asyncHandler(async (req: Request, res: Response) => {
    await templateService.deleteTemplateById(req.params.id as string);

    return successResponse(res, {
        message: 'Template deleted successfully',
    });
});
