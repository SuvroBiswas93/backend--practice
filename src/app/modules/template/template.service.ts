import path from 'node:path';

import { supabase } from '@config/supabase.config';
import { prisma } from '@lib/prisma';
import { Prisma } from '../../../generated/prisma/client.js';
import { TEMPLATE_BUCKET, TEMPLATE_STATUS } from './template.constants';


// Upload new template
export const uploadNewTemplate = async (
    fileBuffer: Buffer,
    mimeType: string,
    originalName: string,
    templateName: string
) => {
    if (!fileBuffer || !mimeType || !originalName || !templateName) {
        throw new Error('Error: Cant get all data');
    }

    const destinationPath = `${templateName}/${originalName}`;

    const { data, error } = await supabase.storage.from(TEMPLATE_BUCKET).upload(destinationPath, fileBuffer, {
        contentType: mimeType,
        upsert: false,
    });

    if (error) {
        throw new Error(`Supabase Storage Error: ${error.message}`);
    }

    const { data: urlData } = supabase.storage.from(TEMPLATE_BUCKET).getPublicUrl(destinationPath);

    return {
        templateName,
        originalName,
        bucketPath: data.path,
        publicUrl: urlData.publicUrl,
        mimeType,
    };
};

type STATUS = typeof TEMPLATE_STATUS[number]

export const createNewTemplate = async (
    templateName: string,
    templateVersion: string,
    storagePath: string,
    config: Record<string, unknown>,
    status: STATUS
) => {
    if (!templateName || !templateVersion || !storagePath || !status) {
        throw new Error('Error: Cannot get all template data');
    }

    return prisma.templates.create({
        data: {
            templateName,
            templateVersion,
            storagePath,
            config: config as Prisma.InputJsonValue,
            status,
        },
    });
}

// export const getAllTemplates = async (): Promise<StorageTemplateItem[]> => {
//     const { data, error } = await supabase.storage.from(templatesBucket).list('', {
//         limit: 100,
//         sortBy: { column: 'name', order: 'asc' },
//     });

//     if (error) {
//         throw new Error(`Supabase Storage Error: ${error.message}`);
//     }

//     return (data ?? []) as StorageTemplateItem[];
// };

// export const getTemplateByID = async (templateId: string): Promise<StorageTemplateItem[]> => {
//     const folderId = normalizeTemplateFolder(templateId);

//     const { data, error } = await supabase.storage.from(templatesBucket).list(folderId, {
//         limit: 100,
//         sortBy: { column: 'name', order: 'asc' },
//     });

//     if (error) {
//         throw new Error(`Supabase Storage Error: ${error.message}`);
//     }

//     return (data ?? []) as StorageTemplateItem[];
// };



