import { TEMPLATE_STATUS } from "./template.constants"

type STATUS = typeof TEMPLATE_STATUS[number]

export interface TemplateFile {
    fileBuffer: Buffer,
    mimeType: string,
    originalName: string,
    templateName: string,
    size: number,
}

export interface TemplateData {
    templateName: string,
    templateVersion: string,
    storagePath: string,
    config: Record<string, unknown>,
    status: STATUS
}

export interface TemplateUpdateData {
    templateName: string,
    templateVersion: string,
    config: Record<string, unknown>,
    status: STATUS,
    storagePath?: string,
}


export interface Template {
    templateFile: TemplateFile,
    templateData: TemplateData
}
