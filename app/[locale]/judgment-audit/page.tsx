import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, type Locale } from '@/lib/i18n/config';
import JsonLd from '@/components/seo/JsonLd';
import { generateFAQSchema, generateSEOMetadata, generateServiceSchema } from '@/lib/utils/seo';
import {
  Areas,
  Cta,
  Deliverables,
  Example,
  Faq,
  FloatingDiagnosticCta,
  Fit,
  Hero,
  Method,
  Objective,
  Paths,
  Pricing,
  Projects,
  Recursos,
  RevealObserver,
  Signals,
  Thesis,
} from '@/components/judgment-audit';
import '@/components/judgment-audit/judgment-audit.css';

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'JudgmentAudit.meta' });

  return generateSEOMetadata({
    title: t('title'),
    description: t('description'),
    image: '/judgment-audit/og.jpg',
    type: 'website',
    locale,
    url: `/${locale}/judgment-audit`,
  });
}

export default async function JudgmentAuditPage({ params }: Props) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const tMeta = await getTranslations({ locale, namespace: 'JudgmentAudit.meta' });
  const serviceSchema = generateServiceSchema('Judgment Audit', tMeta('description'), {
    url: `/${locale}/judgment-audit`,
    offers:
      locale === 'es'
        ? [
            { name: 'Diagnóstico de 1 área', price: '4500000', priceCurrency: 'COP' },
            { name: 'Diagnóstico ampliado', price: '6500000', priceCurrency: 'COP' },
          ]
        : undefined,
  });

  // LocaleChrome already renders <main>; this is the page's scoped root.
  // The Spanish page follows the new brief (example first, fit, pricing, FAQ);
  // English keeps the original structure until its copy is rewritten.
  if (locale === 'es') {
    const tFaq = await getTranslations({ locale, namespace: 'JudgmentAudit.faq' });
    const faqItems = tFaq.raw('items') as Array<{ q: string; a: string; list?: string[]; after?: string }>;
    const faqSchema = generateFAQSchema(
      faqItems.map((item) => ({
        question: item.q,
        answer: [item.a, ...(item.list ?? []), item.after].filter(Boolean).join(' '),
      }))
    );

    return (
      <div className="ja-root">
        <JsonLd data={[serviceSchema, faqSchema]} />
        <Hero secondaryHref="/es/judgment-audit/autodiagnostico" />
        <Signals />
        <Example />
        <Thesis />
        <Method />
        <Deliverables />
        <Areas />
        <Projects />
        <Fit />
        <Pricing />
        <Paths />
        <Recursos />
        <Faq />
        <Cta />
        <FloatingDiagnosticCta />
        <RevealObserver />
      </div>
    );
  }

  return (
    <div className="ja-root">
      <JsonLd data={serviceSchema} />
      <Hero />
      <Signals />
      <Thesis />
      <Method />
      <Deliverables />
      <Example />
      <Areas />
      <Projects />
      <Paths />
      <Objective />
      <Cta />
      <RevealObserver />
    </div>
  );
}
