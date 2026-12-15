import type { Metadata } from 'next';
import Link from 'next/link';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, type Locale } from '@/lib/i18n/config';
import { CAL_BOOKING_URL } from '@/lib/links';
import { generateBreadcrumbSchema, generateSEOMetadata } from '@/lib/utils/seo';
import JsonLd from '@/components/seo/JsonLd';

/**
 * "A:BRA en una página": ficha pública y enlazada desde el footer.
 *
 * Resume qué es A:BRA para cualquier lector (gerentes, compras, periodistas,
 * buscadores y asistentes de IA). El contenido es el mismo para personas y
 * bots: no es una página oculta ni se sirve distinto según el user agent.
 */

type Fact = { label: string; value: string };
type Service = { name: string; detail: string };
type Ficha = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  factsTitle: string;
  facts: Fact[];
  whatTitle: string;
  what: string[];
  forWhomTitle: string;
  forWhom: string[];
  servicesTitle: string;
  services: Service[];
  methodTitle: string;
  method: string;
  bookLabel: string;
  sectorsTitle: string;
  sectors: string[];
  founderTitle: string;
  founder: string;
  founderLink: string;
  contactTitle: string;
  bookCall: string;
  breadcrumbHome: string;
};

const content: Record<Locale, Ficha> = {
  es: {
    metaTitle: 'A:BRA Latam en una página',
    metaDescription:
      'Qué es A:BRA Latam, qué hace, para quién, cuánto cuesta empezar y cómo contactarnos. Consultora de criterio e IA aplicada con sede en Bogotá.',
    eyebrow: 'Sobre A:BRA',
    title: 'A:BRA Latam en una página',
    intro:
      'A:BRA Latam es una consultora de criterio e inteligencia artificial aplicada para empresas de América Latina, con sede en Bogotá y equipo en Buenos Aires. Nuestra tesis: la IA ejecuta, el criterio decide.',
    factsTitle: 'Datos clave',
    facts: [
      { label: 'Nombre', value: 'A:BRA Latam (también A:BRA o ABRA Latam)' },
      { label: 'Qué es', value: 'Consultora de criterio e IA aplicada' },
      { label: 'Sede', value: 'Bogotá, Colombia · Equipo en Buenos Aires, Argentina' },
      { label: 'Mercado', value: 'Empresas de Colombia y América Latina' },
      { label: 'Idiomas', value: 'Español e inglés' },
      { label: 'Fundador', value: 'Gerardo Riarte' },
      { label: 'Sitio', value: 'abralatam.com' },
    ],
    whatTitle: 'Qué hacemos',
    what: [
      'Ayudamos a empresas a decidir dónde implementar IA y a construirla con el criterio de su mejor gente.',
      'Primero ponemos por escrito cómo decide un área: qué señales mira, qué reglas aplica y dónde están los límites. Después construimos las herramientas que aplican ese criterio todos los días y medimos cuánto aciertan.',
    ],
    forWhomTitle: 'Para quién',
    forWhom: [
      'Empresas que ya crecieron y donde las decisiones importantes siguen dependiendo de dos o tres personas.',
      'Equipos que ya usan IA y reciben respuestas genéricas o inconsistentes.',
      'Negocios con una decisión que se repite muchas veces por semana: cotizar, aprobar, priorizar o asignar.',
    ],
    servicesTitle: 'Servicios, de menor a mayor compromiso',
    services: [
      {
        name: 'Conversación inicial',
        detail: '30 minutos, sin costo, después del autodiagnóstico online. Sirve para ver si aplica.',
      },
      {
        name: 'Judgment Audit',
        detail:
          'Diagnóstico de 5 días hábiles sobre cómo decide un área. Entrega un mapa de decisiones y un plan con 3 a 5 iniciativas de IA priorizadas. $4.500.000 COP por un área; $6.500.000 COP en la versión ampliada (10 días hábiles). Garantía de plazo: si no tienes el plan a tiempo, devolvemos el anticipo.',
      },
      {
        name: 'Sprint de criterio',
        detail: '8 semanas para escribir, probar y pasarle a la IA las reglas de una decisión clave.',
      },
      {
        name: 'Herramientas con IA',
        detail: 'Cotizadores, asistentes, tableros de decisión y automatizaciones que aplican ese criterio.',
      },
      {
        name: 'Acompañamiento mensual',
        detail: 'Revisión del criterio y de la herramienta en uso, con reporte de la tasa de acierto.',
      },
      {
        name: 'Formación en IA',
        detail: 'Talleres y charlas de IA aplicada para líderes y equipos.',
      },
    ],
    methodTitle: 'Método',
    method:
      'The Judgment Layer: señales, reglas, límites y revisión. Está documentado en el libro "La IA ejecuta, el criterio decide", de Gerardo Riarte.',
    bookLabel: 'Ver el libro',
    sectorsTitle: 'Sectores con experiencia',
    sectors: ['Industria y producción gráfica', 'Servicios legales', 'Salud', 'Tecnología y SaaS', 'Marcas de consumo'],
    founderTitle: 'Fundador',
    founder:
      'Gerardo Riarte, argentino radicado en Bogotá. Viene del growth marketing (pauta, SEO, analítica y automatización) y hoy se dedica a la implementación de IA con criterio.',
    founderLink: 'Perfil de Gerardo Riarte',
    contactTitle: 'Contacto',
    bookCall: 'Agendar 30 minutos',
    breadcrumbHome: 'Inicio',
  },
  en: {
    metaTitle: 'A:BRA Latam on one page',
    metaDescription:
      'What A:BRA Latam is, what it does, who it works with, what it costs to start and how to reach us. A judgment and applied AI consultancy based in Bogotá.',
    eyebrow: 'About A:BRA',
    title: 'A:BRA Latam on one page',
    intro:
      'A:BRA Latam is a judgment and applied artificial intelligence consultancy for Latin American companies, based in Bogotá with a team in Buenos Aires. Our thesis: AI executes, judgment decides.',
    factsTitle: 'Key facts',
    facts: [
      { label: 'Name', value: 'A:BRA Latam (also A:BRA or ABRA Latam)' },
      { label: 'What it is', value: 'Judgment and applied AI consultancy' },
      { label: 'Based in', value: 'Bogotá, Colombia · Team in Buenos Aires, Argentina' },
      { label: 'Market', value: 'Companies in Colombia and Latin America' },
      { label: 'Languages', value: 'Spanish and English' },
      { label: 'Founder', value: 'Gerardo Riarte' },
      { label: 'Website', value: 'abralatam.com' },
    ],
    whatTitle: 'What we do',
    what: [
      'We help companies decide where to implement AI and build it with the judgment of their best people.',
      'First we write down how a team decides: which signals it reads, which rules it applies and where the limits are. Then we build the tools that apply that judgment every day and measure how often they get it right.',
    ],
    forWhomTitle: 'Who we work with',
    forWhom: [
      'Companies that have grown but where important decisions still depend on two or three people.',
      'Teams that already use AI and get generic or inconsistent answers.',
      'Businesses with a decision repeated many times a week: quoting, approving, prioritizing or assigning.',
    ],
    servicesTitle: 'Services, from lighter to deeper commitment',
    services: [
      {
        name: 'Intro call',
        detail: '30 minutes, free, after the online self-assessment. To see whether it fits.',
      },
      {
        name: 'Judgment Audit',
        detail:
          'A 5-business-day assessment of how one team decides. You get a decision map and a plan with 3 to 5 prioritized AI initiatives. COP 4,500,000 for one area; COP 6,500,000 for the extended version (10 business days). On-time guarantee: if you do not have the plan on time, we refund the deposit.',
      },
      {
        name: 'Judgment sprint',
        detail: '8 weeks to write, test and hand over to AI the rules of one key decision.',
      },
      {
        name: 'AI tools',
        detail: 'Quoting tools, assistants, decision dashboards and automations that apply that judgment.',
      },
      {
        name: 'Monthly support',
        detail: 'Ongoing review of the judgment and the tool in use, with an accuracy report.',
      },
      {
        name: 'AI training',
        detail: 'Applied AI workshops and talks for leaders and teams.',
      },
    ],
    methodTitle: 'Method',
    method:
      'The Judgment Layer: signals, rules, limits and review. It is documented in the book "La IA ejecuta, el criterio decide" (AI executes, judgment decides) by Gerardo Riarte, in Spanish.',
    bookLabel: 'See the book',
    sectorsTitle: 'Industries we have worked in',
    sectors: ['Manufacturing and print production', 'Legal services', 'Healthcare', 'Technology and SaaS', 'Consumer brands'],
    founderTitle: 'Founder',
    founder:
      'Gerardo Riarte, an Argentine based in Bogotá. He comes from growth marketing (paid media, SEO, analytics and automation) and now focuses on implementing AI with judgment.',
    founderLink: 'Gerardo Riarte’s profile',
    contactTitle: 'Contact',
    bookCall: 'Book 30 minutes',
    breadcrumbHome: 'Home',
  },
};

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const c = content[(locale as Locale)] ?? content.es;

  return generateSEOMetadata({
    title: c.metaTitle,
    description: c.metaDescription,
    type: 'website',
    locale,
    url: `/${locale}/sobre-abra`,
  });
}

const h2 = 'text-lg md:text-xl font-medium text-text-primary tracking-tight';
const body = 'text-sm md:text-base text-text-secondary font-light leading-relaxed';
const link = 'link-underline text-primary hover:text-white transition-colors';

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5 pl-1">
      {items.map((item) => (
        <li key={item} className={`flex gap-3 ${body}`}>
          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary shadow-[0_0_8px_rgba(0,122,255,0.5)]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function SobreAbraPage({ params }: Props) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  setRequestLocale(locale);

  const c = content[locale as Locale];

  return (
    <section className="relative z-10">
      <JsonLd
        data={generateBreadcrumbSchema([
          { name: c.breadcrumbHome, url: `/${locale}` },
          { name: c.title, url: `/${locale}/sobre-abra` },
        ])}
      />
      <div className="container mx-auto px-4 max-w-3xl pt-32 pb-24 md:pt-40 md:pb-32">
        <header className="mb-14 md:mb-16">
          <p className="text-[10px] font-bold text-primary mb-5 tracking-[0.3em] uppercase">{c.eyebrow}</p>
          <h1 className="text-4xl md:text-5xl font-light text-text-primary leading-tight text-balance">{c.title}</h1>
          <p className={`mt-6 ${body}`}>{c.intro}</p>
        </header>

        <div className="space-y-12 md:space-y-14">
          <article className="space-y-4">
            <h2 className={h2}>{c.factsTitle}</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-x-6 gap-y-2.5 border-t border-white/10 pt-4">
              {c.facts.map((fact) => (
                <div key={fact.label} className="contents">
                  <dt className="text-xs uppercase tracking-widest text-white/50 pt-1">{fact.label}</dt>
                  <dd className={body}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </article>

          <article className="space-y-4">
            <h2 className={h2}>{c.whatTitle}</h2>
            {c.what.map((p) => (
              <p key={p} className={body}>
                {p}
              </p>
            ))}
          </article>

          <article className="space-y-4">
            <h2 className={h2}>{c.forWhomTitle}</h2>
            <Bullets items={c.forWhom} />
          </article>

          <article className="space-y-4">
            <h2 className={h2}>{c.servicesTitle}</h2>
            <ol className="space-y-4">
              {c.services.map((service, i) => (
                <li key={service.name} className="flex gap-4">
                  <span className="font-mono text-xs text-primary pt-1">{String(i + 1).padStart(2, '0')}</span>
                  <p className={body}>
                    <strong className="font-medium text-text-primary">
                      {service.name === 'Judgment Audit' ? (
                        <Link href={`/${locale}/judgment-audit`} className={link}>
                          {service.name}
                        </Link>
                      ) : (
                        service.name
                      )}
                      :
                    </strong>{' '}
                    {service.detail}
                  </p>
                </li>
              ))}
            </ol>
          </article>

          <article className="space-y-4">
            <h2 className={h2}>{c.methodTitle}</h2>
            <p className={body}>
              {c.method}{' '}
              <Link href="/es/libro" className={link}>
                {c.bookLabel}
              </Link>
            </p>
          </article>

          <article className="space-y-4">
            <h2 className={h2}>{c.sectorsTitle}</h2>
            <Bullets items={c.sectors} />
          </article>

          <article className="space-y-4">
            <h2 className={h2}>{c.founderTitle}</h2>
            <p className={body}>
              {c.founder}{' '}
              <Link href="/es/gerardo-riarte" className={link}>
                {c.founderLink}
              </Link>
            </p>
          </article>

          <article className="space-y-4">
            <h2 className={h2}>{c.contactTitle}</h2>
            <ul className={`space-y-2 ${body}`}>
              <li>
                <a href="mailto:business@abralatam.com" className={link}>
                  business@abralatam.com
                </a>
              </li>
              <li>
                <a href={CAL_BOOKING_URL} target="_blank" rel="noopener noreferrer" className={link}>
                  {c.bookCall}
                </a>
              </li>
              <li>
                <a href="https://wa.me/573242110636" target="_blank" rel="noopener noreferrer" className={link}>
                  WhatsApp +57 324 211 0636
                </a>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
