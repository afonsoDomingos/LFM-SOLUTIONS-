const DEFAULT_PROD_API = 'https://lfm-solutions.onrender.com';

export const API_BASE = (
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? DEFAULT_PROD_API : '')
).replace(/\/$/, '');

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}
