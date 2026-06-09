import { UserRole } from '@/generated/prisma/enums';
import { env } from '@config/env.config';
import { prisma } from '@db';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';

const SUPER_ADMIN_PASSWORD = env.SUPER_ADMIN_PASSWORD || 'Admin@123';

const superAdmin = async () => {
    const dbRole = await prisma.role.findFirst({ where: { name: UserRole.SUPER_ADMIN } });
    if (!dbRole) {
        throw new Error('SUPER_ADMIN role not found');
    }
    const hashedPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 12);

    const superAdmin = await prisma.user.upsert({
        where: { email: env.SUPER_ADMIN_EMAIL },
        update: {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            avatarUrl: faker.image.avatar(),
        },
        create: {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            avatarUrl: faker.image.avatar(),
            email: env.SUPER_ADMIN_EMAIL,
            password: hashedPassword,
            role: 'SUPER_ADMIN',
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

    return superAdmin;
};

export default superAdmin;
