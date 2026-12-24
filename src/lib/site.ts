/** Public address of the site. Vercel fills in its own; set SITE_URL when you connect your own domain. */
const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'http://localhost:3000';
export const SITE = (/^https?:/.test(host) ? host : `https://${host}`).replace(/\/+$/, '');
/** Personal pages with nothing for a search engine. */
export const PRIVATE = ['dashboard', 'account'];
