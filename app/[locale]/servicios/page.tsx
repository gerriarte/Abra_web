import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ButtonLink, Label, RevealObserver, SectionHead, mutedTag } from '@/components/shared/motion';
import { CAL_BOOKING_URL } from '@/lib/links';
import { generateSEOMetadata } from '@/lib/utils/seo';

type Props = { params: Promise<{ locale: string }> };

// Versión solo en español por ahora.
const LOCALE = 'es';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== LOCALE) return {};
  const t = await getTranslations({ locale, namespace: 'servicesPage.meta' });

  return generateSEOMetadata({
    title: t('title'),
    description: t('description'),
    type: 'website',
    locale,
    url: '/es/servicios',
    availableLocales: ['es'],
  });
}

type Stage = {
  name: string;
  what: string;
  for: string;
  receive: string[];
  duration: string;
};

export default async function ServiciosPage({ params }: Props) {
  const { locale } = await params;
  if (locale !== LOCALE) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'servicesPage' });
  const stages = t.raw('stages') as Stage[];
  const approaches = t.raw('approaches.items') as { area: string; question: string }[];
  const companies = t.raw('companies.items') as string[];
  const sectors = t.raw('companies.sectors') as string[];

  return (
    <main className="relative z-10 pt-32">
      {/* Hero */}
      <section className="container mx-auto max-w-7xl px-4 pb-16 lg:px-8">
        <div className="flex max-w-3xl flex-col gap-6">
          <h1 className="abra-h1">{t('hero.title')}</h1>
          <p className="abra-lead abra-lead--lg">{t('hero.lead')}</p>
        </div>
      </section>

      {/* Etapas */}
      <section className="container mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {stages.map((stage, i) => (
            <article key={stage.name} className="abra-card abra-reveal gap-5 p-8 md:p-10">
              <div className="flex items-start justify-between gap-4">
                <Label muted>{String(i + 1).padStart(2, '0')}</Label>
                <Label muted>{stage.duration}</Label>
              </div>
              <h2 className="abra-h3 text-2xl md:text-[28px]">{stage.name}</h2>
              <div className="flex flex-col gap-2">
                <Label muted>{t('stagesLabels.what')}</Label>
                <p className="abra-text">{stage.what}</p>
              </div>
              <div className="flex flex-col gap-2">
                <Label muted>{t('stagesLabels.for')}</Label>
                <p className="abra-text">{stage.for}</p>
              </div>
              <div className="flex flex-col gap-2">
                <Label muted>{t('stagesLabels.receive')}</Label>
                <ul className="flex flex-col gap-2">
                  {stage.receive.map((item) => (
                    <li key={item} className="abra-text">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-auto pt-2">
                <ButtonLink href={CAL_BOOKING_URL} external>
                  {t('cta')}
                </ButtonLink>
              </div>
            </article>
          ))}
        </div>

        {/* Formación: bloque aparte, más chico */}
        <div className="abra-reveal mt-12 flex flex-col gap-3 border-t border-white/[0.08] pt-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1">
            <h3 className="abra-h3 text-xl">{t('training.title')}</h3>
            <p className="abra-text">{t('training.body')}</p>
          </div>
          <ButtonLink href="/es#contact" variant="ghost">
            {t('training.cta')}
          </ButtonLink>
        </div>
      </section>

      {/* Enfoques */}
      <section className="container mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <SectionHead eyebrow={t('approaches.eyebrow')} title={t.rich('approaches.title', mutedTag)} />
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          {approaches.map((item) => (
            <article key={item.area} className="abra-card abra-reveal gap-3">
              <h3 className="abra-h3 text-xl">{item.area}</h3>
              <p className="abra-text">{item.question}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Tipo de empresa */}
      <section className="container mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <SectionHead eyebrow={t('companies.eyebrow')} title={t.rich('companies.title', mutedTag)} />
        <ul className="abra-reveal mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {companies.map((item) => (
            <li key={item} className="abra-card">
              <p className="abra-text abra-text--strong">{item}</p>
            </li>
          ))}
        </ul>
        <div className="abra-reveal mt-12 flex flex-col gap-4">
          <Label muted>{t('companies.sectorsLabel')}</Label>
          <ul className="flex flex-wrap gap-2">
            {sectors.map((sector) => (
              <li key={sector} className="abra-pill">
                {sector}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cierre */}
      <section className="container mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <div className="abra-reveal mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
          <h2 className="abra-h2">{t.rich('closing.title', mutedTag)}</h2>
          <div className="abra-actions justify-center">
            <ButtonLink href={CAL_BOOKING_URL} external>
              {t('closing.ctaDiagnostic')}
            </ButtonLink>
            <ButtonLink href="/es/judgment-audit/autodiagnostico" variant="ghost">
              {t('closing.ctaAssessment')}
            </ButtonLink>
          </div>
        </div>
      </section>
      <RevealObserver />
    </main>
  );
}
