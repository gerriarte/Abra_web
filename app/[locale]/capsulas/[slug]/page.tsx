import type { Metadata } from 'next';
import Link from 'next/link';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/JsonLd';
import VideoEmbed from '@/components/capsulas/VideoEmbed';
import {
  CAPSULAS,
  CAPSULA_AREAS,
  type CapsulaBlock,
  capsulaCoverAlt,
  capsulaFiguraAlt,
  capsulaFiguraPath,
  capsulaImage,
  getCapsula,
  readingMinutes,
  youtubeThumbnail,
  youtubeWatchUrl,
} from '@/data/capsulas';
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateSEOMetadata,
} from '@/lib/utils/seo';
import { figuraSize } from '@/lib/capsulas/figuras';

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return CAPSULAS.map((c) => ({ locale: 'es', slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const capsula = getCapsula(slug);
  if (!capsula) return {};

  return generateSEOMetadata({
    title: capsula.title,
    description: capsula.description,
    // Con video, la miniatura de YouTube; sin video, la portada dibujada.
    image: capsulaImage(capsula),
    type: 'article',
    locale: 'es',
    url: `/es/capsulas/${capsula.slug}`,
    availableLocales: ['es'],
  });
}

const h2 = 'text-xl md:text-2xl font-light text-text-primary tracking-tight';
const body = 'text-base md:text-lg text-text-secondary font-light leading-relaxed';

function Block({ block, slug }: { block: CapsulaBlock; slug: string }) {
  switch (block.type) {
    case 'p':
      return <p className={body}>{block.text}</p>;
    case 'list':
      return (
        <ul className="space-y-3 pl-1">
          {block.items.map((item) => (
            <li key={item} className={`flex gap-3 ${body}`}>
              <span className="mt-3 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-aqua shadow-[0_0_8px_rgba(0,198,186,0.5)]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case 'steps':
      return (
        <ol className="space-y-4 border-l border-white/10 pl-6">
          {block.items.map((step) => (
            <li key={step.label} className={body}>
              <strong className="mb-1 block text-xs font-bold uppercase tracking-[0.25em] text-aqua">
                {step.label}
              </strong>
              {step.text}
            </li>
          ))}
        </ol>
      );
    case 'figura': {
      const { figura } = block;
      const ancho = figuraSize(figura, 'ancho');
      const alto = figuraSize(figura, 'alto');
      return (
        <figure className="py-2">
          <picture>
            <source
              media="(min-width: 768px)"
              srcSet={capsulaFiguraPath(slug, figura.id, 'ancho')}
              width={ancho.width}
              height={ancho.height}
            />
            <img
              src={capsulaFiguraPath(slug, figura.id, 'alto')}
              alt={capsulaFiguraAlt(figura)}
              width={alto.width}
              height={alto.height}
              loading="lazy"
              decoding="async"
              className="h-auto w-full rounded-2xl border border-white/10"
            />
          </picture>
          <figcaption className="mt-3 text-sm font-light leading-relaxed text-white/50">{block.caption}</figcaption>
        </figure>
      );
    }
    case 'quote':
      return (
        <blockquote className="border-l-2 border-aqua pl-5">
          <p className="text-xl font-light italic text-text-primary md:text-2xl">“{block.text}”</p>
          {block.source && <cite className="mt-2 block text-xs not-italic text-white/50">{block.source}</cite>}
        </blockquote>
      );
  }
}

export default async function CapsulaPage({ params }: Props) {
  const { locale, slug } = await params;
  if (locale !== 'es') notFound();
  const capsula = getCapsula(slug);
  if (!capsula) notFound();
  setRequestLocale(locale);

  const url = `/es/capsulas/${capsula.slug}`;
  const { episode } = capsula;
  const thumbnail = episode ? youtubeThumbnail(episode.youtubeId) : undefined;
  const image = capsulaImage(capsula);

  const articleSchema = {
    ...generateArticleSchema({
      title: capsula.title,
      description: capsula.description,
      image,
      url,
      datePublished: capsula.datePublished,
      dateModified: capsula.dateModified ?? capsula.datePublished,
    }),
    inLanguage: 'es',
    articleSection: CAPSULA_AREAS[capsula.area],
  };

  const videoSchema = episode && {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `${episode.label}: ${episode.title}`,
    description: capsula.summary.join(' '),
    thumbnailUrl: [thumbnail],
    uploadDate: episode.uploadDate,
    duration: episode.duration,
    contentUrl: youtubeWatchUrl(episode.youtubeId),
    embedUrl: `https://www.youtube-nocookie.com/embed/${episode.youtubeId}`,
    inLanguage: 'es',
    actor: [...episode.hosts, ...(episode.guests ?? [])].map((name) => ({ '@type': 'Person', name })),
  };

  const faqSchema = generateFAQSchema(capsula.faq.map((f) => ({ question: f.q, answer: f.a })));

  return (
    <article className="relative z-10">
      <JsonLd
        data={[
          articleSchema,
          ...(videoSchema ? [videoSchema] : []),
          faqSchema,
          generateBreadcrumbSchema([
            { name: 'Inicio', url: '/es' },
            { name: 'Cápsulas', url: '/es/capsulas' },
            { name: capsula.title, url },
          ]),
        ]}
      />
      <div className="container mx-auto max-w-3xl px-4 pb-24 pt-32 md:pb-32 md:pt-40">
        <nav aria-label="Migas de pan" className="mb-8 text-xs text-white/50">
          <Link href="/es/capsulas" className="link-underline hover:text-white">
            Cápsulas
          </Link>
          <span className="mx-2">/</span>
          <span>{CAPSULA_AREAS[capsula.area]}</span>
        </nav>

        <header className="mb-10">
          <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.3em] text-aqua">
            {CAPSULA_AREAS[capsula.area]}
          </p>
          <h1 className="text-4xl font-light leading-tight text-text-primary text-balance md:text-5xl">
            {capsula.title}
          </h1>
        </header>

        {episode ? (
          <>
            <VideoEmbed id={episode.youtubeId} title={`${episode.label}: ${episode.title}`} />
            <p className="mt-3 text-xs text-white/40">
              {episode.label} · {episode.hosts.join(' y ')}
              {episode.guests?.length ? `, con ${episode.guests.join(' y ')}` : ''} · {episode.durationLabel} ·{' '}
              <a href={youtubeWatchUrl(episode.youtubeId)} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-white">
                Ver en YouTube
              </a>
            </p>
          </>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- portada generada en el build, 1200×630 */}
            <img
              src={image}
              alt={capsulaCoverAlt(capsula)}
              width={1200}
              height={630}
              className="w-full rounded-2xl border border-white/10"
            />
            <p className="mt-3 text-xs text-white/40">Cápsula de A:BRA · Lectura de {readingMinutes(capsula)} min</p>
          </>
        )}

        <section aria-label="Resumen" className="mt-10 rounded-2xl border border-white/10 bg-surface/40 p-6 md:p-8">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-white/50">En 3 líneas</p>
          <ul className="space-y-3">
            {capsula.summary.map((line) => (
              <li key={line} className="flex gap-3 text-sm font-light leading-relaxed text-text-primary md:text-base">
                <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-aqua" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-14 space-y-14">
          {capsula.sections.map((section) => (
            <section key={section.heading} className="space-y-5">
              <h2 className={h2}>{section.heading}</h2>
              {section.blocks.map((block, i) => (
                <Block key={i} block={block} slug={capsula.slug} />
              ))}
            </section>
          ))}

          <section className="rounded-2xl border border-aqua/30 bg-aqua/5 p-6 md:p-8">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-aqua">Para tu empresa</p>
            <p className="text-xl font-light leading-snug text-text-primary md:text-2xl">{capsula.question}</p>
          </section>

          <section className="space-y-6">
            <h2 className={h2}>Preguntas frecuentes</h2>
            <dl className="divide-y divide-white/10 border-y border-white/10">
              {capsula.faq.map((item) => (
                <div key={item.q} className="py-5">
                  <dt className="mb-2 text-base font-medium text-text-primary md:text-lg">{item.q}</dt>
                  <dd className={body}>{item.a}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-2xl border border-white/10 bg-surface/60 p-6 md:p-10">
            <h2 className="text-2xl font-light leading-snug text-text-primary text-balance md:text-3xl">
              {capsula.cta.title}
            </h2>
            <p className={`mt-4 ${body}`}>{capsula.cta.text}</p>
            <Link
              href="/es/judgment-audit"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-background transition-colors hover:bg-aqua"
            >
              Conocer el Judgment Audit <span aria-hidden="true">→</span>
            </Link>
          </section>

          {capsula.sources && capsula.sources.length > 0 && (
            <section className="space-y-2 text-xs text-white/40">
              <p className="font-bold uppercase tracking-[0.25em]">Fuentes</p>
              <ul className="space-y-1">
                {capsula.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-white">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
