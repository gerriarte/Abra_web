import type { ReactElement } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ButtonLink, Label, METHOD_ICONS, SectionHead, mutedTag } from '@/components/shared/motion';
import LoopDiagram from './LoopDiagram';

type Phase = { name: string; title: string; body: string };

/** Insight = node network, Build = layers, Launch = converging paths, Learn = growing bars. */
const PHASE_ICONS: ReactElement[] = [METHOD_ICONS.expose, METHOD_ICONS.prepare, METHOD_ICONS.decide, METHOD_ICONS.prioritize];

export default function Method() {
  const t = useTranslations('home.method');
  const locale = useLocale();
  const phases = t.raw('phases') as Phase[];

  return (
    <section id="method" className="relative border-t border-white/5 py-24 md:py-32">
      <div className="container mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead eyebrow={t('eyebrow')} title={t.rich('title', mutedTag)} lead={t('lead')} />

        <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="abra-reveal hidden lg:block">
            <LoopDiagram phases={phases.map((p) => p.name)} label={t('loopLabel')} caption={t('loopCaption')} />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {phases.map((phase, i) => (
              <article key={phase.name} className="abra-card abra-reveal">
                {PHASE_ICONS[i]}
                <Label>
                  {String(i + 1).padStart(2, '0')} · {phase.name}
                </Label>
                <h3 className="abra-h3">{phase.title}</h3>
                <p className="abra-text">{phase.body}</p>
              </article>
            ))}
          </div>
        </div>

        <blockquote className="abra-reveal mx-auto mt-16 max-w-2xl text-center text-base font-light italic leading-relaxed text-white/60 md:text-lg">
          &ldquo;{t('quote')}&rdquo;
        </blockquote>

        {t.has('ctaServices') ? (
          <div className="abra-reveal mt-12 flex justify-center">
            <ButtonLink href={`/${locale}/servicios`} variant="ghost">
              {t('ctaServices')}
            </ButtonLink>
          </div>
        ) : null}
      </div>
    </section>
  );
}
