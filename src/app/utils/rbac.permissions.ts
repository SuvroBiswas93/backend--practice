export function hasPermission(userPerms: string[], required: string): boolean {
    if (userPerms.includes('*')) return true;
    if (userPerms.includes(required)) return true;

    const wildcardPerms = userPerms.filter((p) => p.endsWith(':*'));
    for (const wild of wildcardPerms) {
        const prefix = wild.slice(0, -1);
        if (required.startsWith(prefix)) return true;
    }

    return false;
}
