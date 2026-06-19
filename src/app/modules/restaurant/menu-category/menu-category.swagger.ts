/** @swagger
 * tags:
 *   name: Restaurant Menu Categories
 *   description: Restaurant menu category management APIs
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     MenuItemAvailability:
 *       type: string
 *       enum:
 *         - IN_STOCK
 *         - OUT_OF_STOCK
 *         - SEASONAL
 *     MenuCategory:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: 33333333-3333-4333-8333-333333333333
 *         name:
 *           type: string
 *           example: Starters
 *         isActive:
 *           type: boolean
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateMenuCategoryInput:
 *       type: object
 *       required:
 *         - name
 *         - hotelId
 *       properties:
 *         name:
 *           type: string
 *           minLength: 2
 *           example: Starters
 *         isActive:
 *           type: boolean
 *           example: true
 *         hotelId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *     UpdateMenuCategoryInput:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           minLength: 2
 *           example: Starters
 *         isActive:
 *           type: boolean
 *           example: true
 *     MenuCategorySuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/MenuCategory'
 *     MenuCategoryListSuccessResponse:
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
 *             $ref: '#/components/schemas/MenuCategory'
 *     MenuCategoryDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Menu category deleted successfully
 *     MenuErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 */

/** @swagger
 * /restaurants/categories:
 *   post:
 *     summary: Create a menu category
 *     tags: [Restaurant Menu Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateMenuCategoryInput'
 *           example:
 *             name: Starters
 *             isActive: true
 *             hotelId: 11111111-1111-4111-8111-111111111111
 *     responses:
 *       201:
 *         description: Menu category created successfully
 *       400:
 *         description: Invalid input or category with this name already exists
 *   get:
 *     summary: List menu categories
 *     tags: [Restaurant Menu Categories]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Menu categories fetched successfully
 */

/** @swagger
 * /restaurants/categories/{id}:
 *   patch:
 *     summary: Update a menu category
 *     tags: [Restaurant Menu Categories]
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
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMenuCategoryInput'
 *     responses:
 *       200:
 *         description: Menu category updated successfully
 *       400:
 *         description: Invalid update data
 *       404:
 *         description: Menu category not found
 *   delete:
 *     summary: Delete a menu category
 *     tags: [Restaurant Menu Categories]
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
 *         description: Menu category deleted successfully
 *       404:
 *         description: Menu category not found
 */

export const menuCategorySwagger = {};
