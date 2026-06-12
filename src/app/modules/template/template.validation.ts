import { z } from 'zod';
import { ALLOWED_TEMPLATE_MIME_TYPES, TEMPLATE_STATUS, TEMPLATE_UPLOAD_MAX_SIZE } from './template.constants';
import { parseJsonIfString } from '@utils/helpers/json';

const templateVersionSchema = z.preprocess(
    parseJsonIfString,
    z
        .object({
            major: z.coerce.number().int('Major version must be an integer').nonnegative('Major version must be 0 or greater'),
            minor: z.coerce.number().int('Minor version must be an integer').nonnegative('Minor version must be 0 or greater'),
            patch: z.coerce.number().int('Patch version must be an integer').nonnegative('Patch version must be 0 or greater'),
        })
        .transform(({ major, minor, patch }) => `${major}.${minor}.${patch}`),
);

const templateDataUploadSchema = z
    .object({
        templateName: z.string().trim().min(1, 'Template name is required').max(50, 'Template name must be 50 characters or fewer'),
        templateVersion: templateVersionSchema,
        config: z.preprocess(parseJsonIfString, z.record(z.string(), z.unknown()).default({})),
        status: z.enum(TEMPLATE_STATUS),
        id: z.string().trim().min(1).optional(),
        deletedAt: z.coerce.date().nullable().optional(),
        hardPurgeAt: z.coerce.date().nullable().optional(),
        createdAt: z.coerce.date().optional(),
        updatedAt: z.coerce.date().optional(),
    })
    .strict();

// const templateDataUploadSchema = z.object({
//     templateName: z
//         .string()
//         .trim()
//         .min(1, 'Template name is required')
//         .max(50, 'Template name must be 50 characters or fewer'),
//     templateVersion: templateVersionSchema,
//     config: z.preprocess(
//         parseJsonIfString, z.record(z.string(), z.unknown()).default({})
//     ),
//     status: z.enum(TEMPLATE_STATUS),
// }).strict();






export const templateUploadBodySchema = z.object({
    templateData: z.preprocess(parseJsonIfString, templateDataUploadSchema),
}).strict();

export const templateUpdateBodySchema = z.preprocess(
    parseJsonIfString,
    z.union([
        templateUploadBodySchema,
        templateDataUploadSchema,
    ]),
);

export const templateListQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
    status: z.enum(TEMPLATE_STATUS).optional(),
    templateName: z.string().trim().min(1).optional(),
    search: z.string().trim().min(1).optional(),
    includeDeleted: z.coerce.boolean().optional(),
    sortBy: z.enum(['createdAt', 'templateName', 'status']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
}).strict();


export const templateFileSchema = z.object({
    fileBuffer: z.instanceof(Buffer, { message: 'File buffer is required' }),
    originalName: z.string().trim().min(1, 'File name is required').max(255, 'File name is too long'),
    mimeType: z.enum(ALLOWED_TEMPLATE_MIME_TYPES),
    size: z.number().int('File size must be an integer').positive('File size must be greater than zero').max(TEMPLATE_UPLOAD_MAX_SIZE, 'File must be 10MB or smaller'),
});


export const templateIdSchema = z.object({
    id: z.string().trim().uuid('Template ID must be a valid UUID'),
});

export const updateTemplateIDfromParamsSchema = templateIdSchema;

// export const templateValidationSchema = z.object({
//     templateFile: templateFileSchema,
//     templateData: templateDataUploadSchema,
// })




// export type TemplateValidationSchema = z.infer<typeof templateValidationSchema>;
export type TemplateUploadBody = z.infer<typeof templateUploadBodySchema>;
export type TemplateFileInfo = z.infer<typeof templateFileSchema>;
export type TemplateListQueryParams = z.infer<typeof templateListQuerySchema>;
