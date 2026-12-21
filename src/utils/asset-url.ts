/**
 * Resolve a game asset path (e.g. "/assets/icons/weapons/...") against the
 * deployed base path. Assets are self-hosted, no CDN involved.
 */
export const assetUrl = (path: string): string => {
    const clean = path.startsWith("/") ? path.slice(1) : path;
    return `${import.meta.env.BASE_URL}${clean}`;
};

export default assetUrl;