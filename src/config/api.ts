/**
 * Resolves backend API URLs for both single-server local/preview environments
 * and split production deployments (Firebase Hosting frontend + Render backend).
 *
 * Leave VITE_API_BASE_URL empty in local dev so relative /api/* paths hit the
 * local Express server. Set VITE_API_BASE_URL in .env.production to your Render
 * service URL (e.g., https://lampaya-api.onrender.com) with no trailing slash.
 */
function resolveApiBaseUrl(): string {
  const raw = String(import.meta.env.VITE_API_BASE_URL ?? '').trim();
  if (!raw) return '';

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export const API_BASE_URL = resolveApiBaseUrl();

export function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
