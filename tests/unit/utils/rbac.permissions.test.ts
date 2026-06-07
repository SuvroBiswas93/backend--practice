import { hasPermission } from '@utils/rbac.permissions';

describe('hasPermission - nested cases', () => {
    test('exact match for nested permission', () => {
        expect(hasPermission(['room:status:update'], 'room:status:update')).toBe(true);
    });

    test('wildcard matches nested permission', () => {
        expect(hasPermission(['room:status:*'], 'room:status:update')).toBe(true);
        expect(hasPermission(['room:status:*'], 'room:status:read')).toBe(true);
    });

    test('parent wildcard matches nested', () => {
        expect(hasPermission(['room:*'], 'room:status:update')).toBe(true);
        expect(hasPermission(['room:*'], 'room:rate:update')).toBe(true);
    });

    test('sibling wildcard does NOT match', () => {
        expect(hasPermission(['room:rate:*'], 'room:status:update')).toBe(false);
    });

    test('no permission = no access', () => {
        expect(hasPermission([], 'room:status:update')).toBe(false);
        expect(hasPermission(['reservation:create'], 'room:status:update')).toBe(false);
    });
    test('super admin wildcard matches everything', () => {
        expect(hasPermission(['*'], 'room:status:update')).toBe(true);
        expect(hasPermission(['*'], 'any:permission:any')).toBe(true);
    });
});
