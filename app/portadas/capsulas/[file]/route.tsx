import { CAPSULAS, getCapsula } from '@/data/capsulas';
import { COVER_STYLES, type CoverStyle, renderCapsulaCover } from '@/lib/capsulas/cover';

/**
 * Portadas de las cápsulas sin video: /portadas/capsulas/<slug>.png.
 * Se generan en el build. Las cápsulas con video usan la miniatura de YouTube.
 * La extensión .png deja la ruta fuera del middleware de idiomas.
 * /portadas/capsulas/<slug>.<estilo>.png muestra la portada en otro estilo, para comparar.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return CAPSULAS.filter((c) => !c.episode).flatMap((c) => [
    { file: `${c.slug}.png` },
    ...COVER_STYLES.map((s) => ({ file: `${c.slug}.${s}.png` })),
  ]);
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const match = /^([a-z0-9-]+)(?:\.([a-z]+))?\.png$/.exec(file);
  const capsula = match ? getCapsula(match[1]) : undefined;
  const style = match?.[2] as CoverStyle | undefined;
  if (!capsula || capsula.episode || (style && !COVER_STYLES.includes(style))) {
    return new Response('Not found', { status: 404 });
  }
  return renderCapsulaCover(capsula, style);
}
