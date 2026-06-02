import multer from 'multer';
import { ALLOWED_TEMPLATE_MIME_TYPES, TEMPLATE_UPLOAD_MAX_SIZE } from '../modules/template/template.constants';

const storage = multer.memoryStorage();

export const upload = multer({
    storage,
    limits: {
        fileSize: TEMPLATE_UPLOAD_MAX_SIZE,
    },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_TEMPLATE_MIME_TYPES.includes(file.mimetype as (typeof ALLOWED_TEMPLATE_MIME_TYPES)[number])) {
            cb(new Error('Unsupported template file type'));
            return;
        }

        cb(null, true);
    },
});
