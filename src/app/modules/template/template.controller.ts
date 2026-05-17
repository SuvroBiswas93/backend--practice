import type { Request, Response } from "express"
import { uploadNewTemplate } from "./template.service";
import { snakeCase } from 'change-case'


// Handle template upload
export const handleTemplateUpload = async (req: Request, res: Response) => {
    try {
        const file = req.file;
        const { templateName } = req.body;

        const structurizedTemplateName = snakeCase(templateName);

        if(!file) {
            return res.status(400).json({ error: "No file was sent through the req" });
        }

        const uploadResult = await uploadNewTemplate(
            file.buffer,
            file.mimetype,
            file.originalname,
            structurizedTemplateName
        )

        return res.status(201).json({
            message: "File uploaded successfully via MVC!",
            bucket_path: uploadResult.bucketPath,
            public_url: uploadResult.publicUrl,
        });
    }
    catch(err: any) {
        return res.status(500).json({ error: err.message });
    }
}

