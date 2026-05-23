import { AbilityBuilder, PureAbility } from '@casl/ability';
import { createPrismaAbility } from '@casl/prisma';
import type { PrismaQuery } from '@casl/prisma';
import defineAdminAbility from './Role-Specific/ADMIN';
import defineHotelOwnerAbility from './Role-Specific/HOTEL_OWNER';
import defineReceptionistAbility from './Role-Specific/RECEPTIONIST';
import defineSuperAdminAbility from './Role-Specific/SUPER_ADMIN';
import defineViewerAbility from './Role-Specific/VIEWER';

export type AppAbility = PureAbility<[string, any], PrismaQuery>;

export function defineAbilityFor(user: any): AppAbility {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(createPrismaAbility);

    if (user) {
        const role = user.role;

        switch (role) {
            case 'SUPER_ADMIN':
                defineSuperAdminAbility(can, cannot, user);
                break;
            case 'OWNER':
            case 'HOTEL_OWNER':
                defineHotelOwnerAbility(can, cannot, user);
                break;
            case 'ADMIN':
                defineAdminAbility(can, cannot, user);
                break;
            case 'RECEPTIONIST':
                defineReceptionistAbility(can, cannot, user);
                break;
            case 'VIEWER':
            default:
                defineViewerAbility(can, cannot, user);
                break;
        }
    }

    return build();
}
