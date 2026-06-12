/** @swagger
 * tags:
 *   name: Templates
 *   description: Template management APIs
 *
 * components:
 *   schemas:
 *     TemplateStatus:
 *       type: string
 *       enum:
 *         - ACTIVE
 *         - INACTIVE
 *         - DELETED
 *     TemplateVersionInput:
 *       type: object
 *       required:
 *         - major
 *         - minor
 *         - patch
 *       properties:
 *         major:
 *           type: integer
 *           minimum: 0
 *           example: 1
 *         minor:
 *           type: integer
 *           minimum: 0
 *           example: 0
 *         patch:
 *           type: integer
 *           minimum: 0
 *           example: 0
 *     TemplateVersionOutput:
 *       type: string
 *       example: 1.0.0
 *     TemplateConfig:
 *       type: object
 *       additionalProperties: true
 *       example:
 *         type: booking
 *     TemplateCreateInput:
 *       type: object
 *       required:
 *         - templateName
 *         - templateVersion
 *         - status
 *       properties:
 *         templateName:
 *           type: string
 *           maxLength: 50
 *           example: luxury_booking
 *         templateVersion:
 *           $ref: '#/components/schemas/TemplateVersionInput'
 *         config:
 *           $ref: '#/components/schemas/TemplateConfig'
 *         status:
 *           $ref: '#/components/schemas/TemplateStatus'
 *     TemplateUpdateInput:
 *       type: object
 *       required:
 *         - templateName
 *         - templateVersion
 *         - status
 *       properties:
 *         templateName:
 *           type: string
 *           maxLength: 50
 *           example: luxury_booking
 *         templateVersion:
 *           $ref: '#/components/schemas/TemplateVersionInput'
 *         storagePath:
 *           type: string
 *           format: uri
 *           example: https://storage.example.com/templates/luxury_booking.zip
 *         config:
 *           $ref: '#/components/schemas/TemplateConfig'
 *         status:
 *           $ref: '#/components/schemas/TemplateStatus'
 *     Template:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         templateName:
 *           type: string
 *         templateVersion:
 *           $ref: '#/components/schemas/TemplateVersionOutput'
 *         storagePath:
 *           type: string
 *           format: uri
 *         config:
 *           $ref: '#/components/schemas/TemplateConfig'
 *         status:
 *           $ref: '#/components/schemas/TemplateStatus'
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     TemplateMeta:
 *       type: object
 *       properties:
 *         page:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 20
 *         total:
 *           type: integer
 *           example: 100
 *         totalPages:
 *           type: integer
 *           example: 5
 *     TemplateListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Template'
 *         meta:
 *           $ref: '#/components/schemas/TemplateMeta'
 *     TemplateUploadRequest:
 *       type: object
 *       required:
 *         - templateFile
 *         - templateData
 *       properties:
 *         templateFile:
 *           type: string
 *           format: binary
 *         templateData:
 *           type: string
 *           description: JSON string that matches TemplateCreateInput
 *           example: '{"templateName":"luxury_booking","templateVersion":{"major":1,"minor":0,"patch":0},"config":{},"status":"ACTIVE"}'
 *     TemplateUploadSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: object
 *           properties:
 *             uploadResult:
 *               type: object
 *               properties:
 *                 templateName:
 *                   type: string
 *                 originalName:
 *                   type: string
 *                 bucketPath:
 *                   type: string
 *                 publicUrl:
 *                   type: string
 *                   format: uri
 *                 mimeType:
 *                   type: string
 *             templateRecord:
 *               $ref: '#/components/schemas/Template'
 *     TemplateUpdateSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Template'
 *     TemplateDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Template deleted successfully
 *     TemplateErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *         errors:
 *           type: object
 *           nullable: true
 */

/** @swagger
 * /templates:
 *   get:
 *     summary: List templates
 *     tags: [Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         example: 20
 *       - in: query
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/TemplateStatus'
 *       - in: query
 *         name: templateName
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: includeDeleted
 *         schema:
 *           type: boolean
 *         example: false
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, templateName, status]
 *         example: createdAt
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         example: desc
 *     responses:
 *       200:
 *         description: Templates fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateListSuccessResponse'
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateErrorResponse'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateErrorResponse'
 *   post:
 *     summary: Upload a new template
 *     tags: [Templates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/TemplateUploadRequest'
 *     responses:
 *       201:
 *         description: Template uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateUploadSuccessResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateErrorResponse'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateErrorResponse'
 */

/** @swagger
 * /templates/{id}:
 *   patch:
 *     summary: Update a template
 *     tags: [Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The template UUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TemplateUpdateInput'
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/TemplateUpdateInput'
 *     responses:
 *       200:
 *         description: Template updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateUpdateSuccessResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateErrorResponse'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateErrorResponse'
 *   delete:
 *     summary: Delete a template (soft delete)
 *     tags: [Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The template UUID
 *     responses:
 *       200:
 *         description: Template deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateDeleteSuccessResponse'
 *       400:
 *         description: Invalid template ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateErrorResponse'
 *       404:
 *         description: Template not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateErrorResponse'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TemplateErrorResponse'
 */
