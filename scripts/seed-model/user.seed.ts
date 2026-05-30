import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';
import { UserRole, UserStatus } from '../../src/generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';
import seedHotels from './hotel.seed';
import { role } from './role.seed';
import superAdmin from './super-admin';

const userPassword = 'password@123';

export const users = async () => {
    const now = new Date();
    const hashedPassword = await bcrypt.hash(userPassword, 12);

    // create super admin
    await role();
    await superAdmin();

    // Create owner user
    const owner = await prisma.user.upsert({
        where: { email: 'event.owner@hotelbuilder.test' },
        update: {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            avatarUrl: faker.image.avatar(),
            role: UserRole.HOTEL_OWNER,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
            provider: 'email',
        },
        create: {
            email: 'event.owner@hotelbuilder.test',
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            password: hashedPassword,
            avatarUrl: faker.image.avatar(),
            role: UserRole.HOTEL_OWNER,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
            provider: 'email',
        },
    });

    const hotel = await seedHotels({ ownerId: owner.id });

    // Create admin user
    const admin = await prisma.user.upsert({
        where: { email: 'hotel.admin@gmail.com' },
        update: { firstName: faker.person.firstName(), lastName: faker.person.lastName() },
        create: {
            email: 'admin@hotelbuilder.test',
            password: hashedPassword,
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            avatarUrl: faker.image.avatar(),
            role: UserRole.HOTEL_ADMIN,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
            provider: 'email',
            userRoleAssignments: {
                create: {
                    hotel: { connect: { id: hotel[0]!.id } },
                    role: { connect: { name: UserRole.HOTEL_ADMIN } },
                },
            },
        },
    });

    // Create staff users
    const staffRoles = [UserRole.HOTEL_MANAGER, UserRole.HOTEL_RECEPTIONIST, UserRole.VIEWER] as const;
    const staffUsers = await Promise.all(
        staffRoles.map((role) =>
            prisma.user.create({
                data: {
                    email: faker.internet.email(),
                    password: hashedPassword,
                    firstName: faker.person.firstName(),
                    lastName: faker.person.lastName(),
                    avatarUrl: faker.image.avatar(),
                    role: role ?? UserRole.VIEWER,
                    status: UserStatus.ACTIVE,
                    emailVerified: true,
                    emailVerifiedAt: now,
                    provider: 'email',
                    userRoleAssignments: {
                        create: {
                            hotel: { connect: { id: hotel[0]!.id } },
                            role: { connect: { name: role ?? UserRole.VIEWER } },
                        },
                    },
                },
            }),
        ),
    );

    return { owner, admin, staffUsers };
};
