import {
    templateListQuerySchema,
    templateUpdateBodySchema,
    templateUploadBodySchema,
    updateTemplateIDfromParamsSchema,
} from '../../../src/app/modules/template/template.validation';

describe('template validation', () => {
    it('accepts a valid upload payload and normalizes version', () => {
        const result = templateUploadBodySchema.safeParse({
            templateData: JSON.stringify({
                templateName: 'luxury_booking',
                templateVersion: { major: 1, minor: 2, patch: 3 },
                config: { theme: 'ocean' },
                status: 'ACTIVE',
            }),
        });

        expect(result.success).toBe(true);

        if (result.success) {
            expect(result.data.templateData.templateVersion).toBe('1.2.3');
        }
    });

    it('accepts update body as object or wrapped templateData', () => {
        const result = templateUpdateBodySchema.safeParse({
            templateName: 'updated_template',
            templateVersion: { major: 2, minor: 0, patch: 0 },
            config: {},
            status: 'INACTIVE',
        });

        expect(result.success).toBe(true);
    });

    it('rejects list query with limit above 100', () => {
        const result = templateListQuerySchema.safeParse({
            limit: 101,
        });

        expect(result.success).toBe(false);
    });

    it('validates template id params as uuid', () => {
        const result = updateTemplateIDfromParamsSchema.safeParse({
            id: 'not-a-uuid',
        });

        expect(result.success).toBe(false);
    });
});
