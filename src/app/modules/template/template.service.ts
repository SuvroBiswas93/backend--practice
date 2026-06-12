import type { Prisma, TemplateType } from '@/generated/prisma/client';
import { prisma } from '@db';
import { supabase } from '@config';
import { AppError } from '@utils';
import { TEMPLATE_BUCKET } from './template.constants';
import type { TemplateData, TemplateFile, TemplateListParams, TemplateUpdateData } from './template.interface';

const uploadNewTemplate = async (templateFile: TemplateFile) => {
    const { fileBuffer, mimeType, originalName, templateName } = templateFile;

    if (!fileBuffer || !mimeType || !originalName || !templateName) {
        throw new AppError(400, 'All file fields are required');
    }

    const destinationPath = `${templateName}/${originalName}`;

    const { data, error } = await supabase.storage.from(TEMPLATE_BUCKET).upload(destinationPath, fileBuffer, {
        contentType: mimeType,
        upsert: false,
    });

    if (error) {
        throw new AppError(500, `Supabase Storage Error: ${error.message}`);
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

const createNewTemplate = async (templateData: TemplateData) => {
    const { templateName, templateVersion, storagePath, config, status } = templateData;

    if (!templateName || !templateVersion || !storagePath || !status) {
        throw new AppError(400, 'All template data fields are required');
    }

    return prisma.templates.create({
        data: {
            templateName,
            templateVersion,
            storagePath,
            ...(config?.type
                ? {
                      config: {
                          create: {
                              type: config.type as TemplateType,
                          },
                      },
                  }
                : {}),
            status,
        },
    });
};

const assertTemplateExists = async (id: string) => {
    const template = await prisma.templates.findUnique({
        where: { id },
        select: { id: true, deletedAt: true },
    });

    if (!template) {
        throw new AppError(404, 'Template not found');
    }

    return template;
};

const updateTemplateWithId = async (templateData: TemplateUpdateData, id: string) => {
    const { templateName, templateVersion, storagePath, config, status } = templateData;

    if (!id || !templateName || !templateVersion || !status) {
        throw new AppError(400, 'All required fields must be provided');
    }

    await assertTemplateExists(id);

    return prisma.templates.update({
        where: { id },
        data: {
            templateName,
            templateVersion,
            ...(config?.type
                ? {
                      config: {
                          upsert: {
                              create: { type: config.type as TemplateType },
                              update: { type: config.type as TemplateType },
                          },
                      },
                  }
                : {}),
            status,
            ...(storagePath ? { storagePath } : {}),
        },
    });
};

const deleteTemplateById = async (id: string) => {
    if (!id) {
        throw new AppError(400, 'Template ID is required');
    }

    const existingTemplate = await assertTemplateExists(id);

    if (existingTemplate.deletedAt) {
        throw new AppError(400, 'Template already deleted');
    }

    return prisma.templates.update({
        where: { id },
        data: {
            isDelted: true,
            deletedAt: new Date(),
            status: 'DELETED',
        },
    });
};

const getAllTemplatesFromDB = async (params: TemplateListParams) => {
    const { page, limit, status, templateName, search, includeDeleted, sortBy, sortOrder } = params;

    const where: Prisma.TemplatesWhereInput = {
        ...(status ? { status: status as any } : {}),
        ...(!includeDeleted ? { deletedAt: null } : {}),
        ...(templateName ? { templateName: { contains: templateName, mode: 'insensitive' } } : {}),
        ...(search ? { templateName: { contains: search, mode: 'insensitive' } } : {}),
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
};

export const templateService = {
    uploadNewTemplate,
    createNewTemplate,
    updateTemplateWithId,
    deleteTemplateById,
    getAllTemplatesFromDB,
};
