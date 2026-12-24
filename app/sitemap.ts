import type { MetadataRoute } from 'next'; import { PATHS } from '@/lib/routes'; import { PRIVATE, SITE } from '@/lib/site';
export default function sitemap(): MetadataRoute.Sitemap { return PATHS.filter((p) => !PRIVATE.includes(p)).map((p) => ({ url: p ? `${SITE}/${p}` : `${SITE}/` })); }
