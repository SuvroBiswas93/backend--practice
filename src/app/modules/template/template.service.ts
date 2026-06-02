import { supabase } from '@config/supabase.config';
import { prisma } from '@lib/prisma';
import { TEMPLATE_BUCKET } from './template.constants';
import type { TemplateData, TemplateFile, TemplateListParams, TemplateUpdateData } from './template.interface';
import type { Prisma } from '@/generated/prisma/client';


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

    if (!templateName || !templateVersion || !storagePath || !status) {
        throw new Error('Error: Cannot get all template data');
    }


    console.log(config);

    return prisma.templates.create({
        data: {
            templateName,
            templateVersion,
            storagePath,
            ...(config?.type
                ? {
                    config: {
                        create: {
                            type: config.type,
                        },
                    },
                }
                : {}),
            status,
        },
    });
}


export const updateTemplateWithId = async (templateData: TemplateUpdateData, id: string) => {
    const { templateName, templateVersion, storagePath, config, status } = templateData;
    if (!id || !templateName || !templateVersion || !status) {
        throw new Error('Please provide all required fields');
    }

    const updateTemplateData = await prisma.templates.update({
        where: { id },
        data: {
            templateName,
            templateVersion,
            ...(config?.type
                ? {
                    config: {
                        upsert: {
                            create: { type: config.type },
                            update: { type: config.type },
                        },
                    },
                }
                : {}),
            status,
            ...(storagePath ? { storagePath } : {}),
        },
    });

    return updateTemplateData;
}

export const deleteTemplateById = async (id: string) => {
    if (!id) {
        throw new Error('Template ID is required');
    }

    const existingTemplate = await prisma.templates.findUnique({
        where: { id },
        select: { id: true, deletedAt: true },
    });

    if (!existingTemplate) {
        throw new Error('Template not found');
    }

    if (existingTemplate.deletedAt) {
        throw new Error('Template already deleted');
    }

    return prisma.templates.update({
        where: { id },
        data: {
            isDelted: true,
            deletedAt: new Date(),
            status: 'DELETED',
        },
    });
}



export const getAllTemplatesFromDB = async (params: TemplateListParams) => {
    const {
        page,
        limit,
        status,
        templateName,
        search,
        includeDeleted,
        sortBy,
        sortOrder,
    } = params;

    const where: Prisma.TemplatesWhereInput = {
        ...(status ? { status } : {}),
        ...(!includeDeleted ? { deletedAt: null } : {}),
        ...(templateName
            ? { templateName: { contains: templateName, mode: 'insensitive' } }
            : {}),
        ...(search
            ? { templateName: { contains: search, mode: 'insensitive' } }
            : {}),
    };

    const [data, total] = await Promise.all([
        prisma.templates.findMany({
            where,
            orderBy: { [sortBy]: sortOrder },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.templates.count({ where }),
    ]);

    return { data, total };
}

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



