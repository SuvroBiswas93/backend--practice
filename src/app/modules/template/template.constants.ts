export const TEMPLATE_BUCKET = 'templates';
export const TEMPLATE_UPLOAD_MAX_SIZE = 10 * 1024 * 1024;

export const ALLOWED_TEMPLATE_MIME_TYPES = [
  'application/zip',
  'application/x-zip-compressed',
  'application/json',
  'text/html',
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const TEMPLATE_STATUS = ["ACTIVE", "INACTIVE", "ARCHIVED"] as const;

