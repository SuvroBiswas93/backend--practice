import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';
import { UserRole, UserStatus } from '../../src/generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';

const userPassword = 'password@123';

const ownerConfigs = [
    { email: 'hotel.owner1@gmail.com', firstName: 'John', lastName: 'Smith' },
    { email: 'hotel.owner2@gmail.com', firstName: 'Sarah', lastName: 'Johnson' },
    { email: 'hotel.owner3@gmail.com', firstName: 'Michael', lastName: 'Brown' },
];

export const seedUsers = async () => {
    console.log('  └─ Seeding Users...');

    const now = new Date();
    const hashedPassword = await bcrypt.hash(userPassword, 12);

    const owners = await Promise.all(
        ownerConfigs.map((config) =>
            prisma.user.upsert({
                where: { email: config.email },
                update: {
                    firstName: config.firstName,
                    lastName: config.lastName,
                    avatarUrl: faker.image.avatar(),
                },
                create: {
                    email: config.email,
                    firstName: config.firstName,
                    lastName: config.lastName,
                    password: hashedPassword,
                    avatarUrl: faker.image.avatar(),
                    role: UserRole.HOTEL_OWNER,
                    status: UserStatus.ACTIVE,
                    emailVerified: true,
                    emailVerifiedAt: now,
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
                },
            }),
        ),
    );

    const admin = await prisma.user.upsert({
        where: { email: 'hotel.admin@gmail.com' },
        update: {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
        },
        create: {
            email: 'hotel.admin@gmail.com',
            password: hashedPassword,
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            avatarUrl: faker.image.avatar(),
            role: UserRole.HOTEL_ADMIN,
            status: UserStatus.ACTIVE,
            emailVerified: true,
            emailVerifiedAt: now,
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
        },
    });

    const staffRoles = [UserRole.HOTEL_MANAGER, UserRole.HOTEL_RECEPTIONIST, UserRole.VIEWER] as const;

    const staffUsers = await Promise.all(
        staffRoles.map((role) => {
            const email = `staff.${role.toLowerCase()}@gmail.com`;
            return prisma.user.upsert({
                where: { email },
                update: {
                    firstName: faker.person.firstName(),
                    lastName: faker.person.lastName(),
                },
                create: {
                    email,
                    password: hashedPassword,
                    firstName: faker.person.firstName(),
                    lastName: faker.person.lastName(),
                    avatarUrl: faker.image.avatar(),
                    role,
                    status: UserStatus.ACTIVE,
                    emailVerified: true,
                    emailVerifiedAt: now,
                    provider: 'email',
                },
            });
        }),
    );

    console.log(`  ├─ ${owners.length + 1 + staffUsers.length} users seeded`);
    return { owners, admin, staffUsers };
};

export const seedStaffAssignments = async (userId: string, hotelId: string, role: UserRole) => {
    // Create staff member record
    const existingStaff = await prisma.staffMember.findFirst({
        where: { userId, hotelId },
    });

    if (!existingStaff) {
        await prisma.staffMember.create({
            data: { userId, hotelId, role },
        });
    }

    // Create role assignment
    const roleRecord = await prisma.role.findFirst({
        where: { name: role, hotelId },
    });

    if (roleRecord) {
        const existingAssignment = await prisma.roleAssignment.findFirst({
            where: { userId, roleId: roleRecord.id },
        });

        if (!existingAssignment) {
            await prisma.roleAssignment.create({
                data: { userId, roleId: roleRecord.id, hotelId },
            });
        }
    }
};
