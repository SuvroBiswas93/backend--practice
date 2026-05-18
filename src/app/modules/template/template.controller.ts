import type { Request, Response } from 'express';
import { snakeCase } from 'change-case';

import { templateFileSchema, templateIdSchema, templateUploadBodySchema } from './template.validation';
import {  uploadNewTemplate } from './template.service';

// Handle template upload
export const handleTemplateUpload = async (req: Request, res: Response) => {
    try {
        const bodyResult = templateUploadBodySchema.safeParse(req.body);
        const file = req.file;
        if (!bodyResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid template data',
                errors: bodyResult.error.flatten(),
            });
        }

        if (!file) {
            return res.status(400).json({
                success: false,
                message: 'Template file is required',
            });
        }

        const fileResult = templateFileSchema.safeParse({
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
        });

        if (!fileResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid template file',
                errors: fileResult.error.flatten(),
            });
        }

        const structurizedTemplateName = snakeCase(bodyResult.data.templateName);

        const uploadResult = await uploadNewTemplate(
            file.buffer,
            file.mimetype,
            file.originalname,
            structurizedTemplateName
        );

        return res.status(201).json({
            success: true,
            message: 'Template uploaded successfully',
            data: uploadResult,
        });
    } catch (err: any) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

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

