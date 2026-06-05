/**
 * @description
 * Generate URL friendly slug from a text.
 *
 * @param {string} text - The text to generate a slug from.
 * @returns {string} - The generated slug.
 *
 * @example
 *    generateSlug("Deluxe Room 101");
 *    returns "deluxe-room-101"
 */
export function generateSlug(text: string): string {
    if (!text || typeof text !== 'string') {
        throw new Error('Slug text is required');
    }

    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');
}
