import { z } from 'zod';
import { ALLOWED_TEMPLATE_MIME_TYPES, TEMPLATE_UPLOAD_MAX_SIZE } from './template.constants';


export const templateUploadBodySchema = z.object({
  templateName: z
    .string()
    .trim()
    .min(3, 'Template name must be at least 3 characters')
    .max(80, 'Template name must be at most 80 characters')
    .regex(
      /^[a-zA-Z0-9 _-]+$/,
      'Template name can only contain letters, numbers, spaces, underscores, and hyphens'
    ),
});

export const templateFileSchema = z.object({
  originalname: z.string().trim().min(1, 'File name is required').max(255, 'File name is too long'),
  mimetype: z.enum(ALLOWED_TEMPLATE_MIME_TYPES),
  size: z
    .number()
    .int('File size must be an integer')
    .positive('File size must be greater than zero')
    .max(TEMPLATE_UPLOAD_MAX_SIZE, 'File must be 10MB or smaller'),
});

export const templateIdSchema = z.object({
  id: z.string().trim().min(1, 'Template id is required').max(120, 'Template id is too long'),
});

export type TemplateUploadBody = z.infer<typeof templateUploadBodySchema>;
export type TemplateFileInfo = z.infer<typeof templateFileSchema>;
export type TemplateIdParams = z.infer<typeof templateIdSchema>;
