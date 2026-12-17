import { CAPSULAS, getCapsula } from '@/data/capsulas';
import { renderCapsulaCover } from '@/lib/capsulas/cover';

/**
 * Portadas de las cápsulas sin video: /portadas/capsulas/<slug>.png.
 * Se generan en el build. Las cápsulas con video usan la miniatura de YouTube.
 * La extensión .png deja la ruta fuera del middleware de idiomas.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return CAPSULAS.filter((c) => !c.episode).map((c) => ({ file: `${c.slug}.png` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const capsula = file.endsWith('.png') ? getCapsula(file.slice(0, -4)) : undefined;
  if (!capsula || capsula.episode) return new Response('Not found', { status: 404 });
  return renderCapsulaCover(capsula);
}
