/** @swagger
 * tags:
 *   name: Restaurant Menu Items
 *   description: Restaurant menu item management APIs
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     MenuItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: 44444444-4444-4444-8444-444444444444
 *         categoryId:
 *           type: string
 *           format: uuid
 *           example: 33333333-3333-4333-8333-333333333333
 *         name:
 *           type: string
 *           example: Chicken Soup
 *         price:
 *           type: number
 *           format: float
 *           example: 8.5
 *         imageUrl:
 *           type: string
 *           format: uri
 *           nullable: true
 *           example: https://example.com/chicken-soup.jpg
 *         availability:
 *           $ref: '#/components/schemas/MenuItemAvailability'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateMenuItemInput:
 *       type: object
 *       required:
 *         - categoryId
 *         - name
 *         - price
 *       properties:
 *         categoryId:
 *           type: string
 *           format: uuid
 *           example: 33333333-3333-4333-8333-333333333333
 *         name:
 *           type: string
 *           minLength: 2
 *           example: Chicken Soup
 *         price:
 *           type: number
 *           format: float
 *           minimum: 0.01
 *           example: 8.5
 *         imageUrl:
 *           type: string
 *           format: uri
 *           nullable: true
 *           example: https://example.com/chicken-soup.jpg
 *         availability:
 *           $ref: '#/components/schemas/MenuItemAvailability'
 *     UpdateMenuItemInput:
 *       type: object
 *       properties:
 *         categoryId:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           minLength: 2
 *         price:
 *           type: number
 *           format: float
 *           minimum: 0.01
 *         imageUrl:
 *           type: string
 *           format: uri
 *           nullable: true
 *         availability:
 *           $ref: '#/components/schemas/MenuItemAvailability'
 *     MenuItemSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/MenuItem'
 *     MenuItemListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/MenuItem'
 *     MenuItemDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Menu item deleted successfully
 */

/** @swagger
 * /restaurants/menu-items:
 *   post:
 *     summary: Create a menu item
 *     description: Accepts multipart/form-data. Include an image file to upload it to storage automatically.
 *     tags: [Restaurant Menu Items]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - categoryId
 *               - name
 *               - price
 *             properties:
 *               categoryId:
 *                 type: string
 *                 format: uuid
 *               name:
 *                 type: string
 *                 minLength: 2
 *               price:
 *                 type: number
 *                 minimum: 0.01
 *               availability:
 *                 $ref: '#/components/schemas/MenuItemAvailability'
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Optional image file (jpeg, png, webp, avif — max 5MB)
 *     responses:
 *       201:
 *         description: Menu item created successfully
 *       400:
 *         description: Invalid menu item data or category not found
 *   get:
 *     summary: Get all menu items or filter by category
 *     tags: [Restaurant Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: categoryId
 *         required: false
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Optional. Filter items by category UUID
 *     responses:
 *       200:
 *         description: Menu items fetched successfully
 */

/** @swagger
 * /restaurants/menu-items/{id}:
 *   patch:
 *     summary: Update a menu item
 *     description: Accepts multipart/form-data. Include an image file to replace the existing image.
 *     tags: [Restaurant Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               categoryId:
 *                 type: string
 *                 format: uuid
 *               name:
 *                 type: string
 *                 minLength: 2
 *               price:
 *                 type: number
 *                 minimum: 0.01
 *               availability:
 *                 $ref: '#/components/schemas/MenuItemAvailability'
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Optional new image (jpeg, png, webp, avif — max 5MB)
 *     responses:
 *       200:
 *         description: Menu item updated successfully
 *       400:
 *         description: Invalid update data
 *       404:
 *         description: Menu item not found
 *   delete:
 *     summary: Delete a menu item
 *     tags: [Restaurant Menu Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Menu item deleted successfully
 *       404:
 *         description: Menu item not found
 */

export const menuItemSwagger = {};
