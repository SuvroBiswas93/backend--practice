/** @swagger
 * tags:
 *   - name: Menu Categories
 *     description: Menu category management
 *   - name: Menu Items
 *     description: Menu item management
 *
 * components:
 *   schemas:
 *     MenuItemAvailability:
 *       type: string
 *       enum: [IN_STOCK, OUT_OF_STOCK, SEASONAL]
 *       example: IN_STOCK
 *
 *     MenuCategory:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           example: Starters
 *         isActive:
 *           type: boolean
 *           example: true
 *
 *     CreateMenuCategoryInput:
 *       type: object
 *       required: [name]
 *       properties:
 *         name:
 *           type: string
 *           minLength: 2
 *           example: Starters
 *         isActive:
 *           type: boolean
 *           example: true
 *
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
 *
 *     MenuItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         categoryId:
 *           type: string
 *           format: uuid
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
 *
 *     CreateMenuItemInput:
 *       type: object
 *       required: [categoryId, name, price]
 *       properties:
 *         categoryId:
 *           type: string
 *           format: uuid
 *           example: 3fa85f64-5717-4562-b3fc-2c963f66afa6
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
 *
 *     UpdateMenuItemInput:
 *       type: object
 *       properties:
 *         categoryId:
 *           type: string
 *           format: uuid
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
 *         availability:
 *           $ref: '#/components/schemas/MenuItemAvailability'
 *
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
 *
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
 *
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
 *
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
 *
 *     MenuErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Something went wrong
 */

/** @swagger
 * /restaurants/categories:
 *   post:
 *     tags: [Menu Categories]
 *     summary: Create a menu category
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateMenuCategoryInput'
 *     responses:
 *       '201':
 *         description: Menu category created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuCategorySuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuErrorResponse'
 *
 *   get:
 *     tags: [Menu Categories]
 *     summary: Get all menu categories
 *     responses:
 *       '200':
 *         description: Menu categories fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuCategoryListSuccessResponse'
 *
 * /restaurants/categories/{id}:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Menu category UUID
 *
 *   patch:
 *     tags: [Menu Categories]
 *     summary: Update a menu category
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMenuCategoryInput'
 *     responses:
 *       '200':
 *         description: Menu category updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuCategorySuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuErrorResponse'
 *       '404':
 *         description: Menu category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuErrorResponse'
 *
 *   delete:
 *     tags: [Menu Categories]
 *     summary: Delete a menu category
 *     responses:
 *       '200':
 *         description: Menu category deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuCategorySuccessResponse'
 *       '404':
 *         description: Menu category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuErrorResponse'
 */

/** @swagger
 * /restaurants/menu-items:
 *   post:
 *     tags: [Menu Items]
 *     summary: Create a menu item
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateMenuItemInput'
 *     responses:
 *       '201':
 *         description: Menu item created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuItemSuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuErrorResponse'
 *
 *   get:
 *     tags: [Menu Items]
 *     summary: Get menu items by category
 *     parameters:
 *       - name: categoryId
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter items by category UUID
 *     responses:
 *       '200':
 *         description: Menu items fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuItemListSuccessResponse'
 *       '400':
 *         description: Missing categoryId query param
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuErrorResponse'
 *
 * /restaurants/menu-items/{id}:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Menu item UUID
 *
 *   patch:
 *     tags: [Menu Items]
 *     summary: Update a menu item
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMenuItemInput'
 *     responses:
 *       '200':
 *         description: Menu item updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuItemSuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuErrorResponse'
 *       '404':
 *         description: Menu item not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuErrorResponse'
 *
 *   delete:
 *     tags: [Menu Items]
 *     summary: Delete a menu item
 *     responses:
 *       '200':
 *         description: Menu item deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuItemSuccessResponse'
 *       '404':
 *         description: Menu item not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuErrorResponse'
 */

export const menuSwagger = {};
