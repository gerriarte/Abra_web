import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { ButtonLink, Eyebrow, mutedTag } from '@/components/shared/motion';

const AMAZON_URL = 'https://www.amazon.com/dp/B0HQY3VHY8';

/** El libro: solo en español por ahora (la versión en inglés no tiene este bloque). */
export default function Book() {
  const locale = useLocale();
  const t = useTranslations('home.book');

  if (locale !== 'es') return null;

  return (
    <section id="book" className="relative border-t border-white/5 py-24 md:py-32">
      <div className="container mx-auto max-w-7xl px-4 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="abra-reveal mx-auto w-full max-w-xs lg:max-w-sm">
            <Image
              src="/libro/img/portada-la-ia-ejecuta.webp"
              alt={t('cover')}
              width={960}
              height={1355}
              sizes="(max-width: 1024px) 80vw, 380px"
              className="h-auto w-full rounded-lg shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
            />
          </div>

          <div className="abra-reveal flex flex-col gap-6">
            <Eyebrow>{t('eyebrow')}</Eyebrow>
            <h2 className="abra-h2">{t.rich('title', mutedTag)}</h2>
            <p className="abra-lead">{t('body')}</p>
            <div className="abra-actions pt-2">
              <ButtonLink href="/es/libro">{t('ctaEdition')}</ButtonLink>
              <ButtonLink href={AMAZON_URL} variant="ghost" arrow="↗" external>
                {t('ctaAmazon')}
              </ButtonLink>
              <ButtonLink href="/es/judgment-audit" variant="ghost">
                {t('ctaTools')}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
