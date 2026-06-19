/**
 * @swagger
 * components:
 *   schemas:
 *     Role:
 *       type: object
 *       properties:
 *         id: { type: string, format: uuid }
 *         name: { type: string }
 *         hotelId: { type: string, format: uuid, nullable: true }
 *         permissions: { type: array, items: { $ref: '#/components/schemas/Permission' } }
 *         _count: { type: object, properties: { assignments: { type: integer } } }
 *     Permission:
 *       type: object
 *       properties:
 *         id: { type: string, format: uuid }
 *         name: { type: string }
 *         _count: { type: object, properties: { roles: { type: integer } } }
 *     RoleAssignment:
 *       type: object
 *       properties:
 *         id: { type: string, format: uuid }
 *         userId: { type: string, format: uuid }
 *         roleId: { type: string, format: uuid }
 *         hotelId: { type: string, format: uuid, nullable: true }
 *         user: { $ref: '#/components/schemas/UserBrief' }
 *         role: { $ref: '#/components/schemas/Role' }
 *     UserBrief:
 *       type: object
 *       properties:
 *         id: { type: string, format: uuid }
 *         email: { type: string }
 *         firstName: { type: string }
 *         lastName: { type: string }
 *     CreateRoleBody:
 *       type: object
 *       required: [name]
 *       properties:
 *         name: { type: string }
 *         hotelId: { type: string, format: uuid }
 *         permissionNames: { type: array, items: { type: string } }
 *     UpdateRoleBody:
 *       type: object
 *       properties:
 *         name: { type: string }
 *         permissionNames: { type: array, items: { type: string } }
 *     CreatePermissionBody:
 *       type: object
 *       required: [name]
 *       properties:
 *         name: { type: string }
 *     CreateAssignmentBody:
 *       type: object
 *       required: [userId, roleId]
 *       properties:
 *         userId: { type: string, format: uuid }
 *         roleId: { type: string, format: uuid }
 *         hotelId: { type: string, format: uuid }
 *
 * /roles:
 *   get:
 *     tags: [RBAC]
 *     summary: List all roles
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: hotelId
 *         schema: { type: string, format: uuid }
 *         description: Filter roles by hotel (required for non-super-admins)
 *     responses:
 *       200:
 *         description: Roles fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data: { type: array, items: { $ref: '#/components/schemas/Role' } }
 *   post:
 *     tags: [RBAC]
 *     summary: Create a new role (super admin only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateRoleBody' }
 *     responses:
 *       201:
 *         description: Role created successfully
 *       403:
 *         description: Forbidden - super admin access required
 *
 * /roles/{id}:
 *   get:
 *     tags: [RBAC]
 *     summary: Get a role by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Role fetched successfully
 *   patch:
 *     tags: [RBAC]
 *     summary: Update a role (super admin or hotel admin)
 *     description: Super admin can update any role. Hotel admin can only update roles within their own hotel (add/remove permissions).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/UpdateRoleBody' }
 *     responses:
 *       200:
 *         description: Role updated successfully
 *       403:
 *         description: Forbidden - cannot update roles outside your hotel scope
 *   delete:
 *     tags: [RBAC]
 *     summary: Delete a role (super admin only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Role deleted successfully
 *       403:
 *         description: Forbidden - super admin access required
 *
 * /roles/permissions:
 *   get:
 *     tags: [RBAC]
 *     summary: List all permissions
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Permissions fetched successfully
 *   post:
 *     tags: [RBAC]
 *     summary: Create a new permission (super admin only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreatePermissionBody' }
 *     responses:
 *       201:
 *         description: Permission created successfully
 *
 * /roles/permissions/{id}:
 *   delete:
 *     tags: [RBAC]
 *     summary: Delete a permission (super admin only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Permission deleted successfully
 *
 * /roles/assignments:
 *   get:
 *     tags: [RBAC]
 *     summary: List role assignments
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: hotelId
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Assignments fetched successfully
 *   post:
 *     tags: [RBAC]
 *     summary: Assign a role to a user (super admin only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateAssignmentBody' }
 *     responses:
 *       201:
 *         description: Assignment created successfully
 *       403:
 *         description: Forbidden - super admin access required
 *
 * /roles/assignments/{id}:
 *   delete:
 *     tags: [RBAC]
 *     summary: Remove a role assignment (super admin only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Assignment deleted successfully
 *       403:
 *         description: Forbidden - super admin access required
 */
export {};
