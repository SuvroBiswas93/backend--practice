import multer from 'multer';

export const ROOM_IMAGES_BUCKET = 'room-images';
export const ROOM_IMAGE_MAX_SIZE = 10 * 1024 * 1024;

export const ALLOWED_ROOM_IMAGE_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
] as const;

export const uploadRoomImage = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: ROOM_IMAGE_MAX_SIZE },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_ROOM_IMAGE_MIME_TYPES.includes(file.mimetype as typeof ALLOWED_ROOM_IMAGE_MIME_TYPES[number])) {
            cb(new Error('Unsupported image type. Allowed: jpeg, png, webp, avif'));
            return;
        }
        cb(null, true);
    },
});
