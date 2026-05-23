import { AbilityBuilder, PureAbility } from '@casl/ability';
import { createPrismaAbility, type PrismaQuery } from '@/lib/casl-prisma';
import defineAdminAbility from './Role-Specific/ADMIN';
import defineHotelOwnerAbility from './Role-Specific/HOTEL_OWNER';
import defineReceptionistAbility from './Role-Specific/RECEPTIONIST';
import defineSuperAdminAbility from './Role-Specific/SUPER_ADMIN';
import defineViewerAbility from './Role-Specific/VIEWER';
import type { Actions } from './actions';
import type { AppSubject } from './subjects';

export type AbilityUser = {
    id: string;
    email?: string;
    role?: string;
    hotelId?: string;
    planTier?: string;
    staff?: {
        hotelId?: string;
    };
};

export type AppAbility = PureAbility<[Actions | string, AppSubject], PrismaQuery>;

function normalizeAbilityUser(user: AbilityUser): AbilityUser {
    return {
        ...user,
        staff: user.staff ?? (user.hotelId ? { hotelId: user.hotelId } : undefined),
    };
}

export function defineAbilityFor(user?: AbilityUser | null): AppAbility {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(createPrismaAbility);

    if (user) {
        const abilityUser = normalizeAbilityUser(user);
        const role = abilityUser.role;

        switch (role) {
            case 'SUPER_ADMIN':
                defineSuperAdminAbility(can, cannot, abilityUser);
                break;
            case 'MANAGER':
            case 'OWNER':
            case 'HOTEL_OWNER':
                defineHotelOwnerAbility(can, cannot, abilityUser);
                break;
            case 'ADMIN':
                defineAdminAbility(can, cannot, abilityUser);
                break;
            case 'RECEPTIONIST':
                defineReceptionistAbility(can, cannot, abilityUser);
                break;
            case 'VIEWER':
            default:
                defineViewerAbility(can, cannot, abilityUser);
                break;
        }
    }

    return build();
}
