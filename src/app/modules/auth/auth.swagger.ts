/* @swagger
 * tags:
 *   name: Auth
 *   description: Auth API
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new hotel owner
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: John
 *                 description: User first name
 *               lastName:
 *                 type: string
 *                 example: Doe
 *                 description: User last name
 *               email:
 *                 type: string
 *                 example: user@gmail.com
 *                 description: User email
 *               password:
 *                 type: string
 *                 example: Test@123
 *                 description: User password
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: User registered successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 123e4567-e89b-12d3-a456-426614174000
 *                       description: User ID
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                       description: User name
 *                     email:
 *                       type: string
 *                       example: [EMAIL_ADDRESS]
 *                       description: User email
 *                     role:
 *                       type: string
 *                       example: VIEWER
 *                       description: User role
 *                     avatar:
 *                       type: string
 *                       example: https://example.com/avatar.jpg
 *                       description: User avatar
 *                     createdAt:
 *                       type: string
 *                       example: 2022-01-01T00:00:00.000Z
 *                       description: User creation date
 *                     updatedAt:
 *                       type: string
 *                       example: 2022-01-01T00:00:00.000Z
 *                       description: User update date
 *                     accessToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                       description: User access token
 *                     refreshToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                       description: User refresh token
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login with credentials
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@gmail.com
 *                 description: User email
 *               password:
 *                 type: string
 *                 example: Test@123
 *                 description: User password
 *     responses:
 *       200:
 *         description: User logged in successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: User logged in successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                       description: Access token
 *                     refreshToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                       description: Refresh token
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: 123e4567-e89b-12d3-a456-426614174000
 *                           description: User ID
 *                         name:
 *                           type: string
 *                           example: John Doe
 *                           description: User name
 *                         email:
 *                           type: string
 *                           example: [EMAIL_ADDRESS]
 *                           description: User email
 *                         role:
 *                           type: string
 *                           example: HOTELS_ADMIN
 *                           description: User role
 *                         avatar:
 *                           type: string
 *                           description: User avatar
 *                         createdAt:
 *                           type: string
 *                           example: 2022-01-01T00:00:00.000Z
 *                           description: User creation date
 *                         updatedAt:
 *                           type: string
 *                           example: 2022-01-01T00:00:00.000Z
 *                           description: User update date
 */

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout and revoke tokens
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User logged out successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: User logged out successfully
 */

/**
 * @swagger
 * /auth/verify-email/{token}:
 *   get:
 *     summary: Verify email address
 *     tags: [Auth]
 *     parameters:
 *       - name: token
 *         in: path
 *         required: true
 *         description: Email verification token
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Email verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Email verified successfully
 */

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Request password reset
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ForgotPasswordInput"
 *     responses:
 *       200:
 *         description: Password reset requested successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Password reset requested successfully
 */

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Reset password with token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ResetPasswordInput"
 *     responses:
 *       200:
 *         description: Password reset successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Password reset successfully
 */

/**
 * @swagger
 * /auth/change-password:
 *   post:
 *     summary: Change password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ChangePasswordInput"
 *     responses:
 *       200:
 *         description: Password changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Password changed successfully
 */

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: User profile retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 123e4567-e89b-12d3-a456-426614174000
 *                       description: User ID
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                       description: User name
 *                     email:
 *                       type: string
 *                       example: [EMAIL_ADDRESS]
 *                       description: User email
 *                     role:
 *                       type: string
 *                       example: HOTELS_ADMIN
 *                       description: User role
 *                     avatar:
 *                       type: string
 *                       example: https://example.com/avatar.jpg
 *                       description: User avatar
 *                     createdAt:
 *                       type: string
 *                       example: 2022-01-01T00:00:00.000Z
 *                       description: User creation date
 *                     updatedAt:
 *                       type: string
 *                       example: 2022-01-01T00:00:00.000Z
 *                       description: User update date
 */

/**
 * @swagger
 * /auth/google:
 *   get:
 *     summary: Google OAuth login
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: User logged in successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: User logged in successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       description: User ID
 *                     name:
 *                       type: string
 *                       description: User name
 *                     email:
 *                       type: string
 *                       description: User email
 *                     role:
 *                       type: string
 *                       description: User role
 *                     avatar:
 *                       type: string
 *                       description: User avatar
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       description: User creation date
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       description: User update date
 */

/**
 * @swagger
 * /auth/google/callback:
 *   get:
 *     summary: OAuth callback
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: User logged in successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: User logged in successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 123e4567-e89b-12d3-a456-426614174000
 *                       description: User ID
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                       description: User name
 *                     email:
 *                       type: string
 *                       example: [EMAIL_ADDRESS]
 *                       description: User email
 *                     role:
 *                       type: string
 *                       example: HOTELS_ADMIN
 *                       description: User role
 *                     avatar:
 *                       type: string
 *                       example: https://example.com/avatar.jpg
 *                       description: User avatar
 *                     createdAt:
 *                       type: string
 *                       example: 2022-01-01T00:00:00.000Z
 *                       description: User creation date
 *                     updatedAt:
 *                       type: string
 *                       example: 2022-01-01T00:00:00.000Z
 *                       description: User update date
 */
