// tests/ability.test.ts

import { defineAbilityFor } from "@/ability/ability.factory";
import { Subjects } from "@/ability/subjects";

describe('Hotel Owner Ability', () => {
    it('can manage own hotel', () => {
        const user = {
            id: 'user-1',
            role: 'HOTEL_OWNER',
            planTier: 'PRO',
            hotel: { id: 'hotel-1', ownerId: 'user-1' }
        };

        const ability = defineAbilityFor(user);

        expect(ability.can('manage', 'Hotel')).toBe(true);
        expect(ability.can('create', 'Room')).toBe(true);
        expect(ability.can('export', 'Analytics')).toBe(true);
    });

    it('cannot manage other hotel', () => {
        const user = {
            id: 'user-1',
            role: 'HOTEL_OWNER',
            planTier: 'PRO'
        };

        const otherHotel = { id: 'hotel-2', ownerId: 'user-2' };
        const ability = defineAbilityFor(user);

        expect(ability.can('update', Subjects('Hotel', otherHotel))).toBe(false);
    });

    it('starter plan cannot export analytics', () => {
        const user = {
            id: 'user-1',
            role: 'HOTEL_OWNER',
            planTier: 'STARTER',
            hotel: { id: 'hotel-1', ownerId: 'user-1' }
        };

        const ability = defineAbilityFor(user);

        expect(ability.cannot('export', 'Analytics')).toBe(true);
    });
});
