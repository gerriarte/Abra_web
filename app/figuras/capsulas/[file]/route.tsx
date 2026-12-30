import { CAPSULAS, type FiguraFormato, capsulaFiguraDuplicates, capsulaFiguras, getCapsula } from '@/data/capsulas';
import { renderCapsulaFigura } from '@/lib/capsulas/figuras';

/**
 * Figuras en el medio del texto de las cápsulas:
 * /figuras/capsulas/<slug>--<id>-<ancho|alto>.png. Se generan en el build
 * (lib/capsulas/figuras.tsx). La extensión .png deja la ruta fuera del
 * middleware de idiomas.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

const FORMATOS: FiguraFormato[] = ['ancho', 'alto'];

export function generateStaticParams() {
  const dup = capsulaFiguraDuplicates();
  if (dup.length) {
    throw new Error(`Cada figura necesita un id propio dentro de su cápsula: ${dup.join('; ')}.`);
  }
  return CAPSULAS.flatMap((c) =>
    capsulaFiguras(c).flatMap((f) => FORMATOS.map((formato) => ({ file: `${c.slug}--${f.id}-${formato}.png` })))
  );
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const match = /^([a-z0-9-]+)--([a-z0-9-]+)-(ancho|alto)\.png$/.exec(file);
  const capsula = match ? getCapsula(match[1]) : undefined;
  const figura = capsula && capsulaFiguras(capsula).find((f) => f.id === match?.[2]);
  if (!capsula || !figura || !match) {
    return new Response('Not found', { status: 404 });
  }
  return renderCapsulaFigura(capsula, figura, match[3] as FiguraFormato);
}
