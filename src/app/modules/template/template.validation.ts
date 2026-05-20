import { z } from 'zod';
import { ALLOWED_TEMPLATE_MIME_TYPES, TEMPLATE_STATUS, TEMPLATE_UPLOAD_MAX_SIZE } from './template.constants';
import { parseJsonIfString } from '@utils/helpers/json';




const templateDataUploadSchema = z.object({
    templateName: z
        .string()
        .trim()
        .min(1, 'Template name is required')
        .max(50, 'Template name must be 50 characters or fewer'),
    templateVersion: z
        .string()
        .trim()
        .min(1, 'Template version is required')
        .max(30, 'Template version must be 30 characters or fewer'),
    storagePath: z
        .string()
        .trim()
        .min(1, 'Storage path is required')
        .max(500, 'Storage path is too long'),
    config: z.preprocess(
        parseJsonIfString, z.record(z.string(), z.unknown()).default({})
    ),
    status: z.enum(TEMPLATE_STATUS),
    id: z.string().trim().min(1).optional(),
    deletedAt: z.coerce.date().nullable().optional(),
    hardPurgeAt: z.coerce.date().nullable().optional(),
    createdAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
}).strict();


export const templateUploadBodySchema = z.object({
    templateData: z.preprocess(parseJsonIfString, templateDataUploadSchema),
}).strict();


export const templateFileSchema = z.object({
  originalname: z.string().trim().min(1, 'File name is required').max(255, 'File name is too long'),
  mimetype: z.enum(ALLOWED_TEMPLATE_MIME_TYPES),
  size: z
    .number()
    .int('File size must be an integer')
    .positive('File size must be greater than zero')
    .max(TEMPLATE_UPLOAD_MAX_SIZE, 'File must be 10MB or smaller'),
});






export type TemplateUploadBody = z.infer<typeof templateUploadBodySchema>;
export type TemplateFileInfo = z.infer<typeof templateFileSchema>;
