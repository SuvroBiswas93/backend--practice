import { supabase } from '@config/supabase.config';
import { prisma } from '@lib/prisma';
import { Prisma } from '../../../generated/prisma/client.js';
import { TEMPLATE_BUCKET } from './template.constants';
import type { TemplateData, TemplateFile, TemplateUpdateData } from './template.interface';


// Upload new template
export const uploadNewTemplate = async (templateFile: TemplateFile) => {

    const { fileBuffer, mimeType, originalName, templateName } = templateFile;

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



export const createNewTemplate = async (templateData: TemplateData) => {

    const { templateName, templateVersion, storagePath, config, status } = templateData;

    if (!templateName || !templateVersion || !storagePath || !status || !config) {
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


export const updateTemplateWithId = async (templateData: TemplateUpdateData, id: string) => {
    const { templateName, templateVersion, storagePath, config, status } = templateData;
    if (!id || !templateName || !templateVersion || !config || !status) {
        throw new Error('Please provide all required fields');
    }

    const updateTemplateData = await prisma.templates.update({
        where: { id },
        data: {
            templateName,
            templateVersion,
            config: config as Prisma.InputJsonValue,
            status,
            ...(storagePath ? { storagePath } : {}),
        },
    });

    return updateTemplateData;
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



