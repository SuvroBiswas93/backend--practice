import e from "express";
import type { Template } from "./template.validation";
import { supabase } from "@config/supabase.config";




export const getAllTemplates = async (): Promise<Template[]> => {
    const test_data: Template[] = [
        {
            id: 1,
            name: "template_1"
        },
        {
            id: 2,
            name: "template_2"
        },
    ]
    return test_data;
}



export const getTemplateByID = async (template_id: number): Promise<Template> => {
    // filter by template_id
    const test_data: Template = {
                                    id: 1,
                                    name: "template_1"
                                }
    return test_data;
}



export const uploadNewTemplate = async (fileBuffer: Buffer, mimeType: string, originalName: string) => {
    if(!fileBuffer || !mimeType || !originalName) {
        throw new Error("Error: Cant get all data");
    }

    const folderId = `upload_${Date.now()}`;
    const destinationPath = `${folderId}/${originalName}` 


    const { data, error } = await supabase.storage
                            .from('templates')
                            .upload(destinationPath, fileBuffer, {
                                contentType: mimeType,
                                upsert: true,
                            })

                            
    if(error) {
        throw new Error(`Supabase Storage Error: ${error.message}`)
    }

    const { data: urlData } = supabase.storage
        .from("templates")
        .getPublicUrl(destinationPath);


    return {
        bucketPath: data.path,
        publicUrl: urlData.publicUrl,
    }
}

