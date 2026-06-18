import multer from 'multer';

export const MENU_ITEM_IMAGES_BUCKET = 'restaurantImage';
export const MENU_ITEM_IMAGE_MAX_SIZE = 5 * 1024 * 1024; // 5MB

export const ALLOWED_MENU_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const;

export const uploadMenuItemImage = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MENU_ITEM_IMAGE_MAX_SIZE },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_MENU_IMAGE_MIME_TYPES.includes(file.mimetype as (typeof ALLOWED_MENU_IMAGE_MIME_TYPES)[number])) {
            cb(new Error('Unsupported image type. Allowed: jpeg, png, webp, avif'));
            return;
        }
        cb(null, true);
    },
});
