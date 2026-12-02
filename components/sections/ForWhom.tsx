import { useLocale, useTranslations } from 'next-intl';
import { ButtonLink, Label, SectionHead, mutedTag } from '@/components/shared/motion';

/** Para quién: solo en español por ahora (la versión en inglés no tiene este bloque). */
export default function ForWhom() {
  const locale = useLocale();
  const t = useTranslations('home.forWhom');

  if (locale !== 'es') return null;

  const items = t.raw('items') as string[];
  const areas = t.raw('areas') as string[];

  return (
    <section id="for-whom" className="relative border-t border-white/5 py-24 md:py-32">
      <div className="container mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead eyebrow={t('eyebrow')} title={t.rich('title', mutedTag)} />

        <ul className="abra-reveal mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {items.map((item, i) => (
            <li key={item} className="abra-card">
              <p aria-hidden="true" className="font-display text-5xl font-light leading-none tracking-[-0.05em] text-white/[0.12]">
                {String(i + 1).padStart(2, '0')}
              </p>
              <p className="abra-text abra-text--strong">{item}</p>
            </li>
          ))}
        </ul>

        <div className="abra-reveal mt-12 flex flex-col gap-4">
          <Label muted>{t('areasLabel')}</Label>
          <ul className="flex flex-wrap gap-2">
            {areas.map((area) => (
              <li key={area} className="abra-pill">
                {area}
              </li>
            ))}
          </ul>
        </div>

        <div className="abra-reveal mt-12 flex justify-center">
          <ButtonLink href="/es/servicios" variant="ghost">
            {t('cta')}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
