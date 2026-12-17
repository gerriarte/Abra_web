import { defineRouting } from 'next-intl/routing';
import { locales } from './i18n/config';

export const routing = defineRouting({
  locales,
  defaultLocale: 'es',
  localePrefix: 'always', // Always show locale in URL
  // Sin encabezado HTTP Link de hreflang: anunciaba como alternativas URLs sin
  // idioma (/servicios, que redirigen) y versiones en inglés que no existen
  // (/en/capsulas, 404). El hreflang correcto ya va en el HTML y en el sitemap.
  alternateLinks: false
});

