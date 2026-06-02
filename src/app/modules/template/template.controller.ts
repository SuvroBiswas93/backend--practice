import type { Request, Response } from 'express';
import { snakeCase } from 'change-case';

import { templateFileSchema, templateListQuerySchema, templateUpdateBodySchema, templateUploadBodySchema, updateTemplateIDfromParamsSchema } from './template.validation';
import { createNewTemplate, deleteTemplateById, getAllTemplatesFromDB, updateTemplateWithId, uploadNewTemplate } from './template.service';

// Handle template upload
export const handleTemplateUpload = async (req: Request, res: Response) => {
    try {

        // Parsing Body Result
        const bodyResult = templateUploadBodySchema.safeParse(req.body);
        const file = req.file;

        if (!bodyResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid template data',
                errors: bodyResult.error.flatten(),
            });
        }

        // Parsing File
        if (!file) {
            return res.status(400).json({
                success: false,
                message: 'Template file is required',
            });
        }

        const fileResult = templateFileSchema.safeParse({
            fileBuffer: file.buffer,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
        });


        if (!fileResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid template file',
                errors: fileResult.error.flatten(),
            });
        }

        const structurizedTemplateName = snakeCase(bodyResult.data.templateData.templateName);

        const { originalName, mimeType, fileBuffer, size } = fileResult.data;

        const uploadResult = await uploadNewTemplate({
            fileBuffer,
            mimeType,
            originalName,
            templateName: structurizedTemplateName,
            size
        });

        const { templateVersion,config,status } = bodyResult.data.templateData
        console.log(config);
        const newTemplateResult = await createNewTemplate({
            templateName: structurizedTemplateName,
            templateVersion,
            storagePath: uploadResult.publicUrl,
            config,
            status
        });

        return res.status(201).json({
            success: true,
            message: 'Template uploaded successfully',
            data: {
                uploadResult,
                templateRecord: newTemplateResult,
            },
        });
    } catch (err: any) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

export const handleTemplateUpdate = async (req: Request, res: Response) => {
    try {
        const parsedTemplateData = templateUpdateBodySchema.safeParse(req.body);
        const parsedId = updateTemplateIDfromParamsSchema.safeParse({ id: req.params.id });

        if(!parsedId.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid template ID',
                errors: parsedId.error.flatten(),
            });
        }

        if(!parsedTemplateData.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid body data',
                errors: parsedTemplateData.error.flatten(),
            });
        }



        const templateData = 'templateData' in parsedTemplateData.data
            ? parsedTemplateData.data.templateData
            : parsedTemplateData.data;

        const updatedTemplate = await updateTemplateWithId(templateData, parsedId.data.id);

        return res.status(200).json({
            success: true,
            message: 'Template updated successfully',
            data: updatedTemplate,
        });

    } catch(err: any) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }

}

export const getAllTemplates = async (req: Request, res: Response) => {
    try {
        const queryResult = templateListQuerySchema.safeParse(req.query);

        if (!queryResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid query parameters',
                errors: queryResult.error.flatten(),
            });
        }

        const {
            page = 1,
            limit = 20,
            status,
            templateName,
            search,
            includeDeleted = false,
            sortBy = 'createdAt',
            sortOrder = 'desc',
        } = queryResult.data;

        const { data, total } = await getAllTemplatesFromDB({
            page,
            limit,
            status,
            templateName,
            search,
            includeDeleted,
            sortBy,
            sortOrder,
        });

        res.status(200).json({
            success: true,
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })
    }
    catch(err: any) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
}

export const handleTemplateDelete = async (req: Request, res: Response) => {
    try {
        const parsedId = updateTemplateIDfromParamsSchema.safeParse({ id: req.params.id });

        if (!parsedId.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid template ID',
                errors: parsedId.error.flatten(),
            });
        }

        await deleteTemplateById(parsedId.data.id);

        return res.status(200).json({
            success: true,
            message: 'Template deleted successfully',
        });
    } catch (err: any) {
        const statusCode = err.message === 'Template not found' ? 404 : 500;

        return res.status(statusCode).json({
            success: false,
            message: err.message,
        });
    }
}


// export const handleGetAllTemplates = async (_req: Request, res: Response) => {
//     try {
//         const templates = await getAllTemplates();

//         return res.status(200).json({
//             success: true,
//             data: templates,
//         });
//     } catch (err: any) {
//         return res.status(500).json({
//             success: false,
//             message: err.message,
//         });
//     }
// };

// export const handleGetTemplateByID = async (req: Request, res: Response) => {
//     try {
//         const paramsResult = templateIdSchema.safeParse(req.params);

//         if (!paramsResult.success) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Invalid template id',
//                 errors: paramsResult.error.flatten(),
//             });
//         }

//         const templateFiles = await getTemplateByID(paramsResult.data.id);

//         return res.status(200).json({
//             success: true,
//             data: templateFiles,
//         });
//     } catch (err: any) {
//         return res.status(500).json({
//             success: false,
//             message: err.message,
//         });
//     }
// };

