import { defineRouting } from 'next-intl/routing';
import { locales } from './i18n/config';

export const routing = defineRouting({
  locales,
  defaultLocale: 'es',
  localePrefix: 'always' // Always show locale in URL
});

