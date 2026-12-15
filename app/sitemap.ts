import { MetadataRoute } from 'next';
import { defaultLocale, locales } from '@/lib/i18n/config';
import { CASES_DATA } from '@/data/cases';
import { CAPSULAS } from '@/data/capsulas';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.abralatam.com';

// Usa la fecha del último commit en Vercel; si no, la fecha del build
const DEPLOY_DATE = process.env.VERCEL_GIT_COMMIT_DATE
  ? new Date(process.env.VERCEL_GIT_COMMIT_DATE)
  : new Date();

type ChangeFrequency = MetadataRoute.Sitemap[number]['changeFrequency'];

/** hreflang del sitemap: cada versión enlaza a todas, más x-default en español. */
function languageAlternates(path: string) {
  const languages: Record<string, string> = {};
  locales.forEach((locale) => {
    languages[locale] = `${siteUrl}/${locale}${path}`;
  });
  languages['x-default'] = `${siteUrl}/${defaultLocale}${path}`;
  return { languages };
}

/** Una entrada por idioma para una página que existe en todos. */
function bilingual(path: string, changeFrequency: ChangeFrequency, priority: number): MetadataRoute.Sitemap {
  return locales.map((locale) => ({
    url: `${siteUrl}/${locale}${path}`,
    lastModified: DEPLOY_DATE,
    changeFrequency,
    priority,
    alternates: languageAlternates(path),
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  // La raíz (/) redirige al idioma, así que no va en el sitemap: van /es y /en.
  const localeRoutes = [
    ...bilingual('', 'weekly', 1),
    ...bilingual('/judgment-audit', 'monthly', 0.9),
    ...bilingual('/sobre-abra', 'monthly', 0.8),
    ...bilingual('/cases', 'monthly', 0.8),
    ...bilingual('/demo', 'monthly', 0.6),
    ...bilingual('/privacy', 'yearly', 0.3),
    ...bilingual('/terms', 'yearly', 0.3),
  ];

  // Páginas solo en español (algunas estáticas, servidas vía rewrites en next.config.ts)
  const spanishOnlyRoutes = [
    { path: '/es/servicios', priority: 0.8 },
    { path: '/es/capsulas', priority: 0.8 },
    { path: '/es/libro', priority: 0.7 },
    { path: '/es/gerardo-riarte', priority: 0.7 },
    { path: '/es/judgment-audit/autodiagnostico', priority: 0.6 },
    { path: '/es/judgment-audit/canvas', priority: 0.6 },
  ].map(({ path, priority }) => ({
    url: `${siteUrl}${path}`,
    lastModified: DEPLOY_DATE,
    changeFrequency: 'monthly' as const,
    priority,
  }));

  const caseStudyRoutes = Object.keys(CASES_DATA).flatMap((slug) =>
    bilingual(`/case-studies/${slug}`, 'monthly', 0.7)
  );

  // Cápsulas: solo en español, con la fecha de cada una.
  const capsulaRoutes = CAPSULAS.map((c) => ({
    url: `${siteUrl}/es/capsulas/${c.slug}`,
    lastModified: new Date(c.dateModified ?? c.datePublished),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...localeRoutes, ...spanishOnlyRoutes, ...caseStudyRoutes, ...capsulaRoutes];
}
