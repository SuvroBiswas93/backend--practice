import { TEMPLATE_STATUS } from './template.constants';

type STATUS = (typeof TEMPLATE_STATUS)[number];

export interface TemplateFile {
    fileBuffer: Buffer;
    mimeType: string;
    originalName: string;
    templateName: string;
}

export interface TemplateData {
    templateName: string;
    templateVersion: string;
    storagePath: string;
    config: Record<string, unknown>;
    status: STATUS;
}

export interface Template {
    templateFile: TemplateFile;
    templateData: TemplateData;
}
