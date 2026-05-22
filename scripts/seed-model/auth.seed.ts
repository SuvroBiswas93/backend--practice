import { Action, Possession, PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    // Clean existing data
    await prisma.$transaction([
        prisma.auditLog.deleteMany(),
        prisma.session.deleteMany(),
        prisma.userRole.deleteMany(),
        prisma.rolePermission.deleteMany(),
        prisma.user.deleteMany(),
        prisma.role.deleteMany(),
        prisma.permission.deleteMany(),
    ]);

    // ─── Create Permissions ───
    const permissions = await Promise.all([
        // User resource
        prisma.permission.create({ data: { resource: 'users', action: Action.CREATE, possession: Possession.ANY, description: 'Create any user' } }),
        prisma.permission.create({ data: { resource: 'users', action: Action.READ, possession: Possession.ANY, description: 'Read any user' } }),
        prisma.permission.create({ data: { resource: 'users', action: Action.UPDATE, possession: Possession.ANY, description: 'Update any user' } }),
        prisma.permission.create({ data: { resource: 'users', action: Action.DELETE, possession: Possession.ANY, description: 'Delete any user' } }),
        prisma.permission.create({ data: { resource: 'users', action: Action.READ, possession: Possession.OWN, description: 'Read own profile' } }),
        prisma.permission.create({ data: { resource: 'users', action: Action.UPDATE, possession: Possession.OWN, description: 'Update own profile' } }),

        // Post resource
        prisma.permission.create({ data: { resource: 'posts', action: Action.CREATE, possession: Possession.ANY, description: 'Create any post' } }),
        prisma.permission.create({ data: { resource: 'posts', action: Action.READ, possession: Possession.ANY, description: 'Read any post' } }),
        prisma.permission.create({ data: { resource: 'posts', action: Action.UPDATE, possession: Possession.ANY, description: 'Update any post' } }),
        prisma.permission.create({ data: { resource: 'posts', action: Action.DELETE, possession: Possession.ANY, description: 'Delete any post' } }),
        prisma.permission.create({ data: { resource: 'posts', action: Action.CREATE, possession: Possession.OWN, description: 'Create own post' } }),
        prisma.permission.create({ data: { resource: 'posts', action: Action.UPDATE, possession: Possession.OWN, description: 'Update own post' } }),
        prisma.permission.create({ data: { resource: 'posts', action: Action.DELETE, possession: Possession.OWN, description: 'Delete own post' } }),

        // Role management (admin only)
        prisma.permission.create({ data: { resource: 'roles', action: Action.MANAGE, possession: Possession.ANY, description: 'Full role management' } }),

        // Audit logs
        prisma.permission.create({ data: { resource: 'audit-logs', action: Action.READ, possession: Possession.ANY, description: 'Read audit logs' } }),
    ]);

    const permMap = new Map(permissions.map((p) => [`${p.resource}:${p.action}:${p.possession}`, p.id]));

    // ─── Create Roles ───
    const adminRole = await prisma.role.create({
        data: {
            name: 'admin',
            description: 'Full system access',
            isSystem: true,
            rolePermissions: {
                create: permissions.map((p) => ({ permissionId: p.id })),
            },
        },
    });

    const editorRole = await prisma.role.create({
        data: {
            name: 'editor',
            description: 'Can manage own content and read all',
            isSystem: true,
            rolePermissions: {
                create: [
                    permMap.get('posts:READ:ANY'),
                    permMap.get('posts:CREATE:OWN'),
                    permMap.get('posts:UPDATE:OWN'),
                    permMap.get('posts:DELETE:OWN'),
                    permMap.get('users:READ:OWN'),
                    permMap.get('users:UPDATE:OWN'),
                ]
                    .filter(Boolean)
                    .map((pid) => ({ permissionId: pid! })),
            },
        },
    });

    const viewerRole = await prisma.role.create({
        data: {
            name: 'viewer',
            description: 'Read-only access',
            isSystem: true,
            rolePermissions: {
                create: [permMap.get('posts:READ:ANY'), permMap.get('users:READ:OWN')].filter(Boolean).map((pid) => ({ permissionId: pid! })),
            },
        },
    });

    // ─── Create Admin User ───
    const hashedPassword = await bcrypt.hash('admin123', 12);

    const adminUser = await prisma.user.create({
        data: {
            email: 'admin@example.com',
            passwordHash: hashedPassword,
            name: 'System Admin',
            userRoles: {
                create: { roleId: adminRole.id },
            },
        },
    });

    console.log('✅ Seed completed');
    console.log(`Admin: admin@example.com / admin123`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
