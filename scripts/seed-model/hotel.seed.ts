import { UserRole } from '@/generated/prisma/enums';
import { faker } from '@faker-js/faker';
import { prisma } from '../../src/lib/prisma';

interface SeedHotelsOptions {
    ownerId: string;
}

//     model Hotel {
//     id             String   @id @default(uuid())
//     slug           String   @unique
//     name           String
//     description    String?
//     addressId      String?
//     phone          String?
//     email          String?
//     locationLat    Decimal?
//     locationLng    Decimal?
//     logoUrl        String?
//     faviconUrl     String?
//     templateId     String?
//     socialLinksId  String?
//     domainId       String?
//     subscriptionId String?
//     themeId        String?

//     createdAt DateTime @default(now())
//     updatedAt DateTime @updatedAt

//     // Relations
//     amenities           HotelAmenity[]
//     address             Address?             @relation(fields: [addressId], references: [id])
//     socialLinks         SocialLink?          @relation(fields: [socialLinksId], references: [id])
//     domain              Domain?              @relation(fields: [domainId], references: [id])
//     theme               Theme?               @relation(fields: [themeId], references: [id])
//     userRoleAssignments UserRoleAssignment[]
//     guests              Guest[]
//     reservations        Reservation[]
//     hotelServices       HotelService[]
//     outlets             Outlet[]
//     staffMembers        StaffMember[]
//     images              Image[]
//     roomTypes           RoomType[]
// }

export default async function seedHotels(options: SeedHotelsOptions) {
    const { ownerId } = options;

    const hotels = await Promise.all(
        Array.from({ length: 5 }).map((_, i) =>
            prisma.hotel.upsert({
                where: { slug: `hotel-${i}` },
                update: {
                    name: `Hotel ${i}`,
                    description: `Hotel ${i} description`,
                    phone: '+88017' + faker.string.numeric(8),
                    email: faker.internet.email(),
                },
                create: {
                    slug: `hotel-${i}`,
                    name: `Hotel ${i}`,
                    description: `Hotel ${i} description`,
                    phone: '+88017' + faker.string.numeric(8),
                    email: faker.internet.email(),
                    locationLat: faker.location.latitude(),
                    locationLng: faker.location.longitude(),
                    logoUrl: faker.image.avatar(),
                    faviconUrl: faker.image.avatar(),
                    userRoleAssignments: {
                        create: [
                            {
                                user: { connect: { id: ownerId } },
                                role: {
                                    connect: {
                                        name: UserRole.HOTEL_OWNER,
                                    },
                                },
                            },
                        ],
                    },
                },
            }),
        ),
    );

    return hotels;
}
