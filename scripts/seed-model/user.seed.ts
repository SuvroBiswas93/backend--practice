import { faker } from '@faker-js/faker';
import { UserRole, UserStatus } from '../../src/generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';

export const seedUsers = async () => {
    const now = new Date();

    // Create owner user
    const owner = await prisma.user.upsert({
        where: { email: 'event.owner@hotelbuilder.test' },
        update: {
            firstName: 'Event',
            lastName: 'Owner',
            role: UserRole.OWNER,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
            provider: 'email',
        },
        create: {
            email: 'event.owner@hotelbuilder.test',
            firstName: 'Event',
            lastName: 'Owner',
            role: UserRole.OWNER,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
            provider: 'email',
        },
    });

    // Create admin user
    const admin = await prisma.user.upsert({
        where: { email: 'admin@hotelbuilder.test' },
        update: { firstName: faker.person.firstName(), lastName: faker.person.lastName() },
        create: {
            email: 'admin@hotelbuilder.test',
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            role: UserRole.ADMIN,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
            provider: 'email',
        },
    });

    // Create staff users
    const staffRoles = [UserRole.MANAGER, UserRole.RECEPTIONIST, UserRole.VIEWER] as const;
    const staffUsers = await Promise.all(
        Array.from({ length: 3 }).map((_, index) =>
            prisma.user.create({
                data: {
                    email: faker.internet.email(),
                    firstName: faker.person.firstName(),
                    lastName: faker.person.lastName(),
                    role: staffRoles[index] ?? UserRole.VIEWER,
                    status: UserStatus.ACTIVE,
                    emailVerified: true,
                    emailVerifiedAt: now,
                    provider: 'email',
                },
            }),
        ),
    );

    return { owner, admin, staffUsers };
};
