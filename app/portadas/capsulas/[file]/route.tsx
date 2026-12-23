import { CAPSULAS, capsulaCoverDuplicates, getCapsula } from '@/data/capsulas';
import { renderCapsulaCover } from '@/lib/capsulas/cover';

/**
 * Portadas de las cápsulas sin video: /portadas/capsulas/<slug>.png.
 * Se generan en el build (lib/capsulas/cover.tsx), cada una con su propia escena.
 * Las cápsulas con video usan la miniatura de YouTube.
 * La extensión .png deja la ruta fuera del middleware de idiomas.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  const dup = capsulaCoverDuplicates();
  if (dup.length) {
    throw new Error(`Cada cápsula necesita una escena de portada propia: ${dup.join('; ')}.`);
  }
  return CAPSULAS.filter((c) => !c.episode).map((c) => ({ file: `${c.slug}.png` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const match = /^([a-z0-9-]+)\.png$/.exec(file);
  const capsula = match ? getCapsula(match[1]) : undefined;
  if (!capsula || capsula.episode) {
    return new Response('Not found', { status: 404 });
  }
  return renderCapsulaCover(capsula);
}
