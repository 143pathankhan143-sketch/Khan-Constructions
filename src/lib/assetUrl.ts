/**
 * Resolves a static public asset path relative to Vite's configured `base`
 * so assets work identically on local `/` dev servers and subpath hosts
 * like GitHub Pages (`/Khan-Constructions-Website/`).
 */
export function assetUrl(relativePath: string): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const normalizedPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
