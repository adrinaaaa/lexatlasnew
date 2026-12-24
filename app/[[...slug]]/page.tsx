import type { Metadata } from 'next'; import { notFound } from 'next/navigation';
import { AppHost } from '@/app-host/AppHost'; import { COUNTRIES, SLUGS } from '@/lib/data'; import { translator } from '@/lib/i18n'; import { PRIVATE } from '@/lib/site'; import { MODULES, NAV, PATHS } from '@/lib/routes';
type P = { params: Promise<{ slug?: string[] }> };
export const dynamicParams = false;
export const generateStaticParams = () => PATHS.map((p) => ({ slug: p ? [p] : [] }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = (await params).slug?.[0] ?? '', tr = translator('en'), m = MODULES.find((x) => x[0] === p), n = NAV.find((x) => x[0] === p), c = COUNTRIES.find((x) => SLUGS[x] === p);
  const title = c ? `Law in ${tr.country(c)}` : m ? tr.t(m[1]) : n ? tr.t(n[1]) : p === 'about' ? 'About' : p === 'method' ? tr.t('mk_h') : tr.t('title');
  const description = m ? tr.t(m[2]) : c ? `Business, property, consumer and residence rules in ${tr.country(c)}: twenty answers with sources.` : tr.t('lead');
  return { title: `${title} | LexAtlas`, description, alternates: { canonical: '/' + p }, robots: PRIVATE.includes(p) ? { index: false } : undefined, openGraph: { title: `${title} | LexAtlas`, description, siteName: 'LexAtlas', type: 'website', url: '/' + p, images: ['/share.jpg'] } };
}
export default async function Page({ params }: P) { if (((await params).slug?.length ?? 0) > 1) notFound(); return <AppHost />; }
