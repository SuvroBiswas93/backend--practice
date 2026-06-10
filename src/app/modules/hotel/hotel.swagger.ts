/** @swagger
 * tags:
 *   name: Hotels
 *   description: Hotel management APIs
 *
 * components:
 *   schemas:
 *     HotelStatus:
 *       type: string
 *       enum:
 *         - ACTIVE
 *         - INACTIVE
 *         - SUSPENDED
 *         - MAINTENANCE
 *     HotelSeoConfig:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         metaTitle:
 *           type: string
 *           maxLength: 160
 *           example: Luxury 5-Star Hotel
 *         metaDescription:
 *           type: string
 *           maxLength: 160
 *           example: Experience luxury at our 5-star hotel with world-class amenities
 *         metaKeywords:
 *           type: string
 *           maxLength: 200
 *           example: luxury hotel, 5-star, accommodation
 *         ogImage:
 *           type: string
 *           format: url
 *           example: https://example.com/hotel-image.jpg
 *     HotelCreateInput:
 *       type: object
 *       required:
 *         - ownerId
 *         - name
 *       properties:
 *         ownerId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         name:
 *           type: string
 *           minLength: 3
 *           maxLength: 160
 *           example: Grand Palace Hotel
 *         description:
 *           type: string
 *           nullable: true
 *           maxLength: 5000
 *           example: A luxurious 5-star hotel with world-class amenities and services
 *         address:
 *           type: string
 *           nullable: true
 *           maxLength: 500
 *           example: 123 Main Street
 *         city:
 *           type: string
 *           nullable: true
 *           maxLength: 100
 *           example: Dhaka
 *         country:
 *           type: string
 *           nullable: true
 *           maxLength: 100
 *           example: Bangladesh
 *         postalCode:
 *           type: string
 *           nullable: true
 *           maxLength: 20
 *           example: 1212
 *         phone:
 *           type: string
 *           nullable: true
 *           maxLength: 30
 *           example: +8801700000000
 *         email:
 *           type: string
 *           format: email
 *           nullable: true
 *           example: info@grandpalace.com
 *         website:
 *           type: string
 *           format: url
 *           nullable: true
 *           example: https://www.grandpalace.com
 *         logoUrl:
 *           type: string
 *           format: url
 *           nullable: true
 *           example: https://cdn.example.com/logo.png
 *         faviconUrl:
 *           type: string
 *           format: url
 *           nullable: true
 *           example: https://cdn.example.com/favicon.ico
 *         primaryColor:
 *           type: string
 *           pattern: "^#[0-9A-F]{6}$"
 *           example: "#3B82F6"
 *         secondaryColor:
 *           type: string
 *           pattern: "^#[0-9A-F]{6}$"
 *           example: "#1E40AF"
 *         fontFamily:
 *           type: string
 *           maxLength: 50
 *           example: "Inter"
 *         seoConfig:
 *           $ref: '#/components/schemas/HotelSeoConfig'
 *         status:
 *           $ref: '#/components/schemas/HotelStatus'
 *     Hotel:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         slug:
 *           type: string
 *         name:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         address:
 *           type: string
 *           nullable: true
 *         city:
 *           type: string
 *           nullable: true
 *         country:
 *           type: string
 *           nullable: true
 *         postalCode:
 *           type: string
 *           nullable: true
 *         phone:
 *           type: string
 *           nullable: true
 *         email:
 *           type: string
 *           nullable: true
 *         website:
 *           type: string
 *           nullable: true
 *         logoUrl:
 *           type: string
 *           nullable: true
 *         faviconUrl:
 *           type: string
 *           nullable: true
 *         primaryColor:
 *           type: string
 *         secondaryColor:
 *           type: string
 *         fontFamily:
 *           type: string
 *         published:
 *           type: boolean
 *         publishedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         owner:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             email:
 *               type: string
 *             firstName:
 *               type: string
 *             lastName:
 *               type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 * /hotels:
 *   post:
 *     tags:
 *       - Hotels
 *     security:
 *       - bearerAuth: []
 *     summary: Create a new hotel
 *     description: Create a new hotel
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HotelCreateInput'
 *     responses:
 *       201:
 *         description: Hotel created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: number
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Hotel'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 *   get:
 *     tags:
 *       - Hotels
 *     security:
 *       - bearerAuth: []
 *     summary: Get all hotels with pagination
 *     description: Get all hotels with pagination
 *     parameters:
 *       - name: ownerId
 *         in: query
 *         schema:
 *           type: string
 *           format: uuid
 *       - name: status
 *         in: query
 *         schema:
 *           $ref: '#/components/schemas/HotelStatus'
 *       - name: city
 *         in: query
 *         schema:
 *           type: string
 *       - name: published
 *         in: query
 *         schema:
 *           type: boolean
 *       - name: search
 *         in: query
 *         schema:
 *           type: string
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       200:
 *         description: Hotels fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Hotel'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       500:
 *         description: Server error
 *
 * /hotels/{slug}:
 *   get:
 *     tags:
 *       - Hotels
 *     security:
 *       - bearerAuth: []
 *     summary: Get hotel by slug
 *     description: Get hotel by slug
 *     parameters:
 *       - name: slug
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           example: grand-palace-hotel
 *     responses:
 *       200:
 *         description: Hotel fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Hotel'
 *       404:
 *         description: Hotel not found
 *       500:
 *         description: Server error
 *
 * /hotels/details/{id}:
 *   get:
 *     tags:
 *       - Hotels
 *     security:
 *       - bearerAuth: []
 *     summary: Get hotel by ID
 *     description: Get hotel by ID
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Hotel fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Hotel'
 *       404:
 *         description: Hotel not found
 *       500:
 *         description: Server error
 *
 * /hotels/{id}:
 *   patch:
 *     tags:
 *       - Hotels
 *     security:
 *       - bearerAuth: []
 *     summary: Update hotel
 *     description: Update hotel
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HotelCreateInput'
 *     responses:
 *       200:
 *         description: Hotel updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Hotel'
 *       404:
 *         description: Hotel not found
 *       500:
 *         description: Server error
 *   delete:
 *     tags:
 *       - Hotels
 *     summary: Delete hotel
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Hotel deleted successfully
 *       404:
 *         description: Hotel not found
 *       500:
 *         description: Server error
 *
 * /hotels/{id}/publish:
 *   post:
 *     tags:
 *       - Hotels
 *     security:
 *       - bearerAuth: []
 *     summary: Publish hotel
 *     description: Publish hotel
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Hotel published successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Hotel'
 *       404:
 *         description: Hotel not found
 *       500:
 *         description: Server error
 *
 * /hotels/{id}/unpublish:
 *   post:
 *     tags:
 *       - Hotels
 *     security:
 *       - bearerAuth: []
 *     summary: Unpublish hotel
 *     description: Unpublish hotel
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Hotel unpublished successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Hotel'
 *       404:
 *         description: Hotel not found
 *       500:
 *         description: Server error
 */
