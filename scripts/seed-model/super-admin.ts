import { UserRole } from '@/generated/prisma/enums';
import { env } from '@config/env.config';
import { prisma } from '@db';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';

const SUPER_ADMIN_PASSWORD = env.SUPER_ADMIN_PASSWORD || 'Admin@123';

const superAdmin = async () => {
    const dbRole = await prisma.role.upsert({
        where: { name: UserRole.SUPER_ADMIN },
        update: { name: UserRole.SUPER_ADMIN },
        create: {
            name: UserRole.SUPER_ADMIN,
            permissions: {
                create: [
                    { name: 'CREATE_USER' },
                    { name: 'READ_USER' },
                    { name: 'UPDATE_USER' },
                    { name: 'DELETE_USER' },
                    { name: 'CREATE_ROLE' },
                    { name: 'READ_ROLE' },
                    { name: 'UPDATE_ROLE' },
                    { name: 'DELETE_ROLE' },
                    { name: 'CREATE_PERMISSION' },
                    { name: 'READ_PERMISSION' },
                    { name: 'UPDATE_PERMISSION' },
                    { name: 'DELETE_PERMISSION' },
                    { name: 'CREATE_HOTEL' },
                    { name: 'READ_HOTEL' },
                    { name: 'UPDATE_HOTEL' },
                    { name: 'DELETE_HOTEL' },
                ],
            },
        },
    });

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
