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
    roleId?: string;
    hotelId?: string;
    planTier?: string;
    staff?: {
        hotelId?: string;
        roleId?: string;
    };
};

export type AppAbility = PureAbility<[Actions | string, AppSubject], PrismaQuery>;

export type DynamicPermission = {
    action: string;
    subject: AppSubject | string;
    scope?: string | null;
    conditions?: unknown;
    inverted?: boolean | null;
};

function normalizeAbilityUser(user: AbilityUser): AbilityUser {
    return {
        ...user,
        staff: user.staff ?? (user.hotelId ? { hotelId: user.hotelId } : undefined),
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function scopedConditions(user: AbilityUser, permission: DynamicPermission): Record<string, unknown> | undefined {
    const scope = permission.scope ?? 'CUSTOM';
    const conditions = isRecord(permission.conditions) ? permission.conditions : {};

    switch (scope) {
        case 'ALL':
            return undefined;
        case 'SELF':
            return { id: user.id };
        case 'OWN':
            return { ownerId: user.id };
        case 'HOTEL':
        case 'OWN_HOTEL': {
            const hotelId = user.staff?.hotelId ?? user.hotelId;

            return hotelId ? { hotelId } : conditions;
        }
        case 'CUSTOM':
        default:
            return Object.keys(conditions).length > 0 ? conditions : undefined;
    }
}

function defineDynamicAbilities(
    can: Parameters<typeof defineSuperAdminAbility>[0],
    cannot: Parameters<typeof defineSuperAdminAbility>[1],
    user: AbilityUser,
    permissions: DynamicPermission[],
): void {
    for (const permission of permissions) {
        const defineRule = permission.inverted ? cannot : can;

        defineRule(
            permission.action,
            permission.subject,
            scopedConditions(user, permission),
        );
    }
}

export function defineAbilityFor(user?: AbilityUser | null, permissions: DynamicPermission[] = []): AppAbility {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(createPrismaAbility);

    if (user) {
        const abilityUser = normalizeAbilityUser(user);

        if (permissions.length > 0) {
            defineDynamicAbilities(can, cannot, abilityUser, permissions);
            return build();
        }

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
