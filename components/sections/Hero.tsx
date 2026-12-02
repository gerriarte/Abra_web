import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ButtonLink, Eyebrow } from '@/components/shared/motion';
import { CAL_BOOKING_URL } from '@/lib/links';
import HeroFlow from '@/components/hero/HeroFlow';

// The second line of the headline is quieter (#7FA3BC), as in the book's landing.
const titleTags = { muted: (chunks: ReactNode) => <span className="abra-hero-muted">{chunks}</span> };

export default function Hero() {
  const t = useTranslations('home.hero');
  const locale = useLocale();
  const capabilities = t.raw('capabilities') as string[];

  return (
    <section
      id="hero"
      className="relative flex h-[100svh] min-h-[640px] w-full items-start overflow-hidden bg-[#020C17] pt-28 pb-14 lg:items-center lg:pb-0"
    >
      {/* Flow: scattered decisions pass the filter and leave aligned. Canvas only; the copy is server-rendered. */}
      <HeroFlow />

      {/* Scrim: dark behind the copy. Mobile: top, where the copy sits. Desktop: left. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(2,12,23,0.85)_0%,rgba(2,12,23,0.55)_35%,rgba(2,12,23,0)_55%)] lg:bg-[linear-gradient(90deg,rgba(2,12,23,0.85)_0%,rgba(2,12,23,0.6)_30%,rgba(2,12,23,0)_50%)]"
      />

      <div className="container relative z-10 mx-auto w-full max-w-7xl px-4 lg:px-8">
        <div className="flex max-w-[600px] flex-col gap-7">
          <div className="abra-rise">
            <Eyebrow>{t('eyebrow')}</Eyebrow>
          </div>
          <h1 className="abra-hero-title abra-rise abra-rise-delay-1">{t.rich('title', titleTags)}</h1>
          <div className="abra-rise abra-rise-delay-2 flex flex-col gap-7">
            <p className="abra-lead abra-lead--lg">{t('lead')}</p>
            <div className="abra-actions">
              <ButtonLink href={CAL_BOOKING_URL} external>
                {t('ctaPrimary')}
              </ButtonLink>
              <ButtonLink href={locale === 'es' ? '/es/judgment-audit/autodiagnostico' : `/${locale}/judgment-audit`} variant="ghost">
                {t('ctaSecondary')}
              </ButtonLink>
            </div>
            <ul
              aria-label={t('capabilitiesLabel')}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white/60"
            >
              {capabilities.map((item, i) => (
                <li key={item} className="flex items-center gap-3">
                  {i > 0 ? <span aria-hidden="true" className="text-white/25">·</span> : null}
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
