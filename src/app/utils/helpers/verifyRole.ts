import { prisma } from '@db';

// model Role {
//     id        String   @id @default(uuid())
//     name      String   @unique
//     createdAt DateTime @default(now())

//     permissions Permission[]
//     assignments UserRoleAssignment[]
// }

// model Permission {
//     id        String   @id @default(uuid())
//     name      String   @unique
//     createdAt DateTime @default(now())

//     roles Role[]
// }

// model UserRoleAssignment {
//     id      String  @id @default(uuid())
//     userId  String
//     roleId  String
//     hotelId String?

//     user  User   @relation(fields: [userId], references: [id], onDelete: Cascade)
//     role  Role   @relation(fields: [roleId], references: [id], onDelete: Cascade)
//     hotel Hotel? @relation(fields: [hotelId], references: [id], onDelete: SetNull)

//     @@unique([userId, roleId, hotelId])
//     @@index([userId, hotelId])
// }

export const verifyRole = async (userId: string, hotelId: string, roleId: string) => {
    const role = await prisma.userRoleAssignment.findUnique({
        where: {
            userId_roleId_hotelId: {
                userId,
                hotelId,
                roleId,
            },
        },
    });

    if (!role) {
        throw new Error('Role not found');
    }

    return role;
};

const verifyPermission = async (userId: string, hotelId: string, permissionId: string) => {
    const permission = await prisma.permission.findFirst({
        where: {
            id: permissionId,
            roles: {
                some: {
                    assignments: {
                        some: {
                            userId,
                            hotelId,
                        },
                    },
                },
            },
        },
    });

    if (!permission) {
        throw new Error('Permission not found');
    }

    return permission;
};
