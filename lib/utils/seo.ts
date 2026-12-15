import { Metadata } from 'next';
import { defaultLocale, locales, type Locale } from '@/lib/i18n/config';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.abralatam.com';
const siteName = 'A:BRA Latam';
const organizationId = `${siteUrl}/#organization`;
const founderId = `${siteUrl}/#gerardo-riarte`;
const defaultDescription = {
  en: 'A:BRA Latam is a judgment and applied AI consultancy for Latin American companies. We help you decide where AI pays off and build it with the judgment of your best people. AI executes, judgment decides.',
  es: 'A:BRA Latam es una consultora de criterio e IA aplicada para empresas de América Latina. Te ayudamos a decidir dónde usar IA y a construirla con el criterio de tu mejor gente. La IA ejecuta, el criterio decide.',
};

/** Quita el prefijo de idioma de una ruta: '/es/cases' → '/cases', '/es' → ''. */
function stripLocale(path: string): string {
  for (const loc of locales) {
    if (path === `/${loc}`) return '';
    if (path.startsWith(`/${loc}/`)) return path.slice(loc.length + 1);
  }
  return path;
}

const ogLocale: Record<Locale, string> = { es: 'es_CO', en: 'en_US' };


export interface SEOConfig {
  title: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  locale?: string;
  noindex?: boolean;
  nofollow?: boolean;
  /** Idiomas en los que existe la página. Por defecto, todos. */
  availableLocales?: readonly Locale[];
}

/**
 * Genera metadatos SEO completos con Open Graph y Twitter Cards
 */
export function generateSEOMetadata(config: SEOConfig): Metadata {
  const {
    title,
    description,
    keywords = [],
    image,
    url,
    type = 'website',
    locale = defaultLocale,
    noindex = false,
    nofollow = false,
    availableLocales = locales,
  } = config;

  const fullTitle = title.includes('A:BRA') ? title : `${title} | ${siteName}`;
  const metaDescription = description || defaultDescription[locale as 'en' | 'es'] || defaultDescription.en;
  const imageUrl = image ? (image.startsWith('http') ? image : `${siteUrl}${image}`) : `${siteUrl}/abra.png`;
  const pageUrl = url ? (url.startsWith('http') ? url : `${siteUrl}${url}`) : siteUrl;

  // hreflang: cada versión se declara a sí misma y a sus pares, más x-default
  // apuntando al idioma por defecto (español). Sin url (layout raíz) se usa la home.
  const basePath = url && !url.startsWith('http') ? stripLocale(url) : '';
  const languages: Record<string, string> = {};
  availableLocales.forEach((loc) => {
    languages[loc] = `${siteUrl}/${loc}${basePath}`;
  });
  const xDefaultLocale = availableLocales.includes(defaultLocale) ? defaultLocale : availableLocales[0];
  languages['x-default'] = `${siteUrl}/${xDefaultLocale}${basePath}`;

  const alternates: Metadata['alternates'] = {
    canonical: pageUrl,
    languages: url ? languages : undefined,
  };

  const robots = [
    noindex ? 'noindex' : 'index',
    nofollow ? 'nofollow' : 'follow',
    'max-image-preview:large',
    'max-snippet:-1',
    'max-video-preview:-1',
  ].join(', ');

  return {
    title: fullTitle,
    description: metaDescription,
    keywords: keywords.length > 0 ? keywords : undefined,
    robots: {
      index: !noindex,
      follow: !nofollow,
      googleBot: {
        index: !noindex,
        follow: !nofollow,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    alternates,
    openGraph: {
      type: type === 'article' ? 'article' : 'website',
      locale: ogLocale[locale as Locale] ?? ogLocale.es,
      alternateLocale: availableLocales
        .filter((loc) => loc !== locale)
        .map((loc) => ogLocale[loc]),
      url: pageUrl,
      siteName,
      title: fullTitle,
      description: metaDescription,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: metaDescription,
      images: [imageUrl],
      // TODO(ger): confirmar el handle real de X/Twitter; @abra_agency parece un placeholder.
      creator: '@abra_agency',
      site: '@abra_agency',
    },
    metadataBase: new URL(siteUrl),
    authors: [{ name: siteName }],
    creator: siteName,
    publisher: siteName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
  };
}

/**
 * Genera schema JSON-LD para la organización (A:BRA Latam).
 *
 * sameAs queda vacío a propósito: los perfiles de LinkedIn e Instagram de la
 * empresa todavía no están confirmados, y un sameAs a la cuenta equivocada
 * confunde a buscadores y modelos sobre qué es A:BRA. Agregalos acá cuando los
 * confirmes (LinkedIn company, Instagram, Google Business Profile).
 */
export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': organizationId,
    name: siteName,
    alternateName: ['A:BRA', 'ABRA Latam', 'abralatam'],
    url: `${siteUrl}/es`,
    logo: `${siteUrl}/abra.png`,
    image: `${siteUrl}/abra.png`,
    description: defaultDescription.es,
    slogan: 'La IA ejecuta, el criterio decide.',
    email: 'business@abralatam.com',
    founder: { '@id': founderId },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bogotá',
      addressRegion: 'Bogotá D.C.',
      addressCountry: 'CO',
    },
    areaServed: [
      { '@type': 'Country', name: 'Colombia' },
      { '@type': 'Country', name: 'Argentina' },
      { '@type': 'Place', name: 'Latinoamérica' },
    ],
    knowsAbout: [
      'Implementación de inteligencia artificial en empresas',
      'Diagnóstico de procesos de decisión',
      'Growth marketing',
      'Automatización con IA',
    ],
    knowsLanguage: ['es', 'en'],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: 'business@abralatam.com',
      availableLanguage: ['Spanish', 'English'],
    },
  };
}

/**
 * Genera schema JSON-LD para el fundador (Person).
 */
export function generateFounderSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': founderId,
    name: 'Gerardo Riarte',
    url: `${siteUrl}/es/gerardo-riarte`,
    image: `${siteUrl}/Gerardo%20Riarte.webp`,
    jobTitle: 'Fundador de A:BRA Latam',
    worksFor: { '@id': organizationId },
    nationality: { '@type': 'Country', name: 'Argentina' },
    homeLocation: { '@type': 'Place', name: 'Bogotá, Colombia' },
    knowsAbout: ['Growth marketing', 'Inteligencia artificial aplicada', 'Estrategia digital'],
    sameAs: ['https://www.linkedin.com/in/gerardoriarte/'],
  };
}

/**
 * Genera schema JSON-LD para una página de preguntas frecuentes.
 */
export function generateFAQSchema(items: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

/**
 * Genera schema JSON-LD para WebSite con SearchAction
 */
export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: siteUrl,
    description: defaultDescription.es,
    inLanguage: ['es', 'en'],
    publisher: { '@id': organizationId },
  };
}

/**
 * Genera schema JSON-LD para Service
 */
export function generateServiceSchema(
  serviceName: string,
  description: string,
  options: { url?: string; offers?: Array<{ name: string; price: string; priceCurrency: string }> } = {}
) {
  const serviceUrl = options.url
    ? options.url.startsWith('http') ? options.url : `${siteUrl}${options.url}`
    : siteUrl;

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: serviceName,
    serviceType: serviceName,
    provider: { '@id': organizationId },
    description,
    areaServed: { '@type': 'Place', name: 'Latinoamérica' },
    url: serviceUrl,
    ...(options.offers && options.offers.length > 0
      ? {
          offers: options.offers.map((offer) => ({
            '@type': 'Offer',
            name: offer.name,
            price: offer.price,
            priceCurrency: offer.priceCurrency,
            url: serviceUrl,
          })),
        }
      : {}),
  };
}

/**
 * Genera schema JSON-LD para Article/WebPage (Case Study)
 */
export function generateArticleSchema(config: {
  title: string;
  description: string;
  image?: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
  author?: string;
}) {
  const {
    title,
    description,
    image,
    url,
    datePublished,
    dateModified,
    author = siteName,
  } = config;

  const imageUrl = image ? (image.startsWith('http') ? image : `${siteUrl}${image}`) : `${siteUrl}/abra.png`;
  const pageUrl = url.startsWith('http') ? url : `${siteUrl}${url}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    image: imageUrl,
    url: pageUrl,
    datePublished: datePublished || new Date().toISOString(),
    dateModified: dateModified || new Date().toISOString(),
    author: author === siteName ? { '@id': organizationId } : { '@type': 'Organization', name: author, url: siteUrl },
    publisher: { '@id': organizationId },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
  };
}

/**
 * Genera schema JSON-LD para BreadcrumbList
 */
export function generateBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}

