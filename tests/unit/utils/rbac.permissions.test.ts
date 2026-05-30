import { hasPermission } from '@utils';

describe('hasPermission', () => {
    it('should return true if user has "*" permission', () => {
        expect(hasPermission(['*'], 'anyPermission')).toBe(true);
    });

    it('should return true if user has required permission', () => {
        expect(hasPermission(['view'], 'view')).toBe(true);
    });

    it('should return true if user has wildcard permission', () => {
        expect(hasPermission(['hotel:manage:*'], 'hotel:manage:delete')).toBe(true);
    });

    it('should return false if user does not have required permission', () => {
        expect(hasPermission(['view'], 'edit')).toBe(false);
    });

    it('should return false if user does not have wildcard permission', () => {
        expect(hasPermission(['hotel:manage:view'], 'hotel:manage:delete')).toBe(false);
    });
});
