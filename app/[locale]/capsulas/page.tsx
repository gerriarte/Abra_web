import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/JsonLd';
import CapsulasIndex, { type CapsulaCard } from '@/components/capsulas/CapsulasIndex';
import { CAPSULAS, CAPSULA_AREAS, type CapsulaArea, readingMinutes, youtubeThumbnail } from '@/data/capsulas';
import { generateBreadcrumbSchema, generateSEOMetadata } from '@/lib/utils/seo';

/**
 * Índice de cápsulas (solo en español). Cada cápsula es un problema de empresa;
 * la mayoría parte de un episodio del podcast MultiAsking y algunas no tienen video.
 */

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.abralatam.com';
const TITLE = 'Cápsulas: problemas de empresa, leídos con criterio';
const DESCRIPTION =
  'Problemas reales de empresas, muchos a partir del podcast MultiAsking: qué suele salir mal y cómo leerlos con criterio antes de sumar IA.';

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return [{ locale: 'es' }];
}

export async function generateMetadata(): Promise<Metadata> {
  return generateSEOMetadata({
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    locale: 'es',
    url: '/es/capsulas',
    availableLocales: ['es'],
  });
}

export default async function CapsulasPage({ params }: Props) {
  const { locale } = await params;
  if (locale !== 'es') notFound();
  setRequestLocale(locale);

  const items: CapsulaCard[] = CAPSULAS.map((c) => ({
    slug: c.slug,
    area: c.area,
    areaLabel: CAPSULA_AREAS[c.area],
    title: c.title,
    lead: c.summary[0],
    meta: c.episode
      ? `${c.episode.label} · ${c.episode.durationLabel}`
      : `Lectura de ${readingMinutes(c)} min`,
    thumbnail: c.episode ? youtubeThumbnail(c.episode.youtubeId) : undefined,
  }));

  // Solo se muestran como filtro las áreas que ya tienen al menos una cápsula.
  const areas = (Object.keys(CAPSULA_AREAS) as CapsulaArea[])
    .filter((id) => CAPSULAS.some((c) => c.area === id))
    .map((id) => ({ id, label: CAPSULA_AREAS[id] }));

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    description: DESCRIPTION,
    url: `${siteUrl}/es/capsulas`,
    inLanguage: 'es',
    publisher: { '@id': `${siteUrl}/#organization` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: CAPSULAS.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${siteUrl}/es/capsulas/${c.slug}`,
        name: c.title,
      })),
    },
  };

  return (
    <section className="relative z-10">
      <JsonLd
        data={[
          collectionSchema,
          generateBreadcrumbSchema([
            { name: 'Inicio', url: '/es' },
            { name: 'Cápsulas', url: '/es/capsulas' },
          ]),
        ]}
      />
      <div className="container mx-auto max-w-5xl px-4 pb-24 pt-32 md:pb-32 md:pt-40">
        <header className="mb-12 max-w-3xl md:mb-14">
          <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Cápsulas</p>
          <h1 className="text-4xl font-light leading-tight text-text-primary text-balance md:text-5xl">
            Problemas de empresa, leídos con criterio
          </h1>
          <p className="mt-6 text-sm font-light leading-relaxed text-text-secondary md:text-base">
            Cada cápsula ordena un problema concreto de empresa, casi siempre a partir de un episodio del podcast
            MultiAsking: qué pasa, qué suele salir mal y cómo lo leemos antes de sumar IA.
          </p>
        </header>

        <CapsulasIndex items={items} areas={areas} />
      </div>
    </section>
  );
}
