import { UserRole } from '../../src/generated/prisma/enums';
import { env } from '@config';
import { prisma } from '@db';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';

const SUPER_ADMIN_PASSWORD = env.SUPER_ADMIN_PASSWORD || 'Admin@123';

export async function seedSuperAdmin() {
    const dbRole = await prisma.role.findFirst({
        where: { name: UserRole.SUPER_ADMIN, hotelId: null },
    });

    if (!dbRole) {
        throw new Error('SUPER_ADMIN role not found. Run roles seed first.');
    }

    const hashedPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 12);

    const user = await prisma.user.upsert({
        where: { email: env.SUPER_ADMIN_EMAIL },
        update: {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            avatarUrl: faker.image.avatar(),
            password: hashedPassword,
            role: UserRole.SUPER_ADMIN,
            status: 'ACTIVE',
            emailVerified: true,
            emailVerifiedAt: new Date(),
        },
        create: {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            avatarUrl: faker.image.avatar(),
            email: env.SUPER_ADMIN_EMAIL,
            password: hashedPassword,
            role: UserRole.SUPER_ADMIN,
            status: 'ACTIVE',
            emailVerified: true,
            emailVerifiedAt: new Date(),
            provider: 'email',
            address: {
                create: {
                    street: faker.location.streetAddress(),
                    city: faker.location.city(),
                    state: faker.location.state(),
                    postalCode: faker.location.zipCode(),
                    country: faker.location.country(),
                },
            },
            userRoleAssignments: {
                create: {
                    roleId: dbRole.id,
                },
            },
        },
    });

    const existingAssignment = await prisma.roleAssignment.findFirst({
        where: { userId: user.id, roleId: dbRole.id },
    });

    if (!existingAssignment) {
        await prisma.roleAssignment.create({
            data: { userId: user.id, roleId: dbRole.id },
        });
    }

    console.log('✅ Super admin seeded successfully');
}
