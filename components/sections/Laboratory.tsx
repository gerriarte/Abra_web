import { useLocale, useTranslations } from 'next-intl';
import { Label, SectionHead, mutedTag } from '@/components/shared/motion';

const NOUGRAM_URL = 'https://nougram.co';
const PLIEGO_URL = 'https://www.abralatam.com/pliego';

type Product = {
  eyebrow: string;
  title: string;
  headline: string;
  description: string;
  status: string;
  highlightsLabel: string;
  highlights: string[];
  cta: string;
};

export default function Laboratory() {
  const t = useTranslations('home.lab');
  const locale = useLocale();
  const nougram = t.raw('products.nougram') as Product;
  // Pliego solo existe en español por ahora.
  const pliego = locale === 'es' && t.has('products.pliego') ? (t.raw('products.pliego') as Product) : null;

  return (
    <section id="laboratory" className="relative border-t border-white/5 py-24 md:py-32">
      <div className="container mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHead eyebrow={t('eyebrow')} title={t.rich('title', mutedTag)} lead={t('lead')} />

        <div className="grid gap-5 md:grid-cols-2">
          <ProductCard product={nougram} href={NOUGRAM_URL} />
          {pliego ? <ProductCard product={pliego} href={PLIEGO_URL} /> : null}
        </div>

        <p className="abra-reveal mt-12 max-w-3xl border-t border-white/5 pt-8 text-sm font-light italic leading-relaxed text-white/55">
          {t('microcopy')}
        </p>
      </div>
    </section>
  );
}

function ProductCard({ product, href }: { product: Product; href: string }) {
  return (
    <article className="abra-card abra-reveal gap-5 p-8 md:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Label muted>{product.eyebrow}</Label>
        <span className="abra-pill">{product.status}</span>
      </div>
      <h3 className="abra-h3 text-3xl md:text-4xl">{product.title}</h3>
      <p className="abra-text abra-text--strong">{product.headline}</p>
      <p className="abra-text">{product.description}</p>
      {product.highlights.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {product.highlights.map((item) => (
            <li key={item} className="abra-text text-sm">
              {item}
            </li>
          ))}
        </ul>
      ) : null}
      <a href={href} target="_blank" rel="noopener noreferrer" className="abra-link mt-auto pt-2">
        {product.cta}
        <span aria-hidden="true">↗</span>
      </a>
    </article>
  );
}
