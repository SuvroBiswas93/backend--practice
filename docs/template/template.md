# Template Module

Short description
-----------------

The Template module handles uploading, storing, and managing website templates (ZIP archives, HTML packages, or related assets). Currently the module is focused on file upload to Supabase storage and returning publicly accessible URLs. The plan is to add persistent metadata (via Prisma), versioning, and ownership/permission checks.

Current behavior
----------------

- Validates presence of an uploaded file in the controller (basic check).
- Uses Multer with memory storage to accept multipart uploads.
- Uploads files to the `templates` bucket in Supabase and returns a public URL.


Routes (current)
----------------

- `POST /templates` — multipart upload endpoint. Expects a `templateFile` file field and a `templateName` body field. The controller delegates to the service which uploads to Supabase and returns `bucketPath` and `publicUrl`.

Next steps (planned)
--------------------

- Add Zod validation middleware for `templateName` and file metadata.
- Move business rules into the service layer and persist template metadata with Prisma.
- Add versioning, ownership (hotel association), and publish/unpublish status.
- Add authorization so only permitted users can upload templates.

