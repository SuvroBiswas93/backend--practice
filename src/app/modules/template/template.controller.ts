import type { Request, Response } from 'express';
import { snakeCase } from 'change-case';

import { templateFileSchema, templateUploadBodySchema } from './template.validation';
import { createNewTemplate, uploadNewTemplate } from './template.service';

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

        const structurizedTemplateName = snakeCase(bodyResult.data.templateData.templateName);

        const uploadResult = await uploadNewTemplate({
            fileBuffer: file.buffer,
            mimeType: file.mimetype,
            originalName: file.originalname,
            templateName: structurizedTemplateName
        });

        const newTemplateResult = await createNewTemplate(
            bodyResult.data.templateData.templateName,
            bodyResult.data.templateData.templateVersion,
            uploadResult.publicUrl,
            {},
            bodyResult.data.templateData.status
        );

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

