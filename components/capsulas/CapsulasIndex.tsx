'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { CapsulaArea } from '@/data/capsulas';

export type CapsulaCard = {
  slug: string;
  area: CapsulaArea;
  areaLabel: string;
  title: string;
  lead: string;
  /** Episodio y duración, o tiempo de lectura si la cápsula no tiene video. */
  meta: string;
  /** Miniatura del video o portada dibujada. Si falta, se muestra un fondo con el área. */
  thumbnail?: string;
};

/**
 * Índice de cápsulas filtrable por área. Todas las tarjetas se renderizan en el
 * servidor; el filtro solo oculta las que no corresponden.
 */
export default function CapsulasIndex({
  items,
  areas,
}: {
  items: CapsulaCard[];
  areas: Array<{ id: CapsulaArea; label: string }>;
}) {
  const [area, setArea] = useState<CapsulaArea | 'todas'>('todas');
  const visible = useMemo(
    () => (area === 'todas' ? items : items.filter((item) => item.area === area)),
    [area, items]
  );

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-1.5 text-xs tracking-wide transition-colors ${
      active
        ? 'border-aqua bg-aqua/10 text-aqua'
        : 'border-white/15 text-white/60 hover:border-white/40 hover:text-white'
    }`;

  return (
    <div>
      <div role="group" aria-label="Filtrar por área" className="mb-10 flex flex-wrap gap-2">
        <button type="button" onClick={() => setArea('todas')} className={chip(area === 'todas')} aria-pressed={area === 'todas'}>
          Todas
        </button>
        {areas.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setArea(a.id)}
            className={chip(area === a.id)}
            aria-pressed={area === a.id}
          >
            {a.label}
          </button>
        ))}
      </div>

      <ul className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {visible.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/es/capsulas/${item.slug}`}
              className="group block overflow-hidden rounded-2xl border border-white/10 bg-surface/40 transition-colors hover:border-aqua/50"
            >
              <div className="aspect-video overflow-hidden bg-black">
                {item.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element -- miniatura de YouTube o portada generada
                  <img
                    src={item.thumbnail}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-full w-full flex-col justify-end bg-gradient-to-br from-aqua/25 via-surface to-black p-6 transition duration-500 group-hover:scale-[1.03]"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-aqua">{item.areaLabel}</span>
                    <span className="mt-2 text-sm font-light text-white/60">La IA ejecuta, el criterio decide</span>
                  </div>
                )}
              </div>
              <div className="space-y-3 p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-aqua">{item.areaLabel}</p>
                <h2 className="text-xl font-light leading-snug text-text-primary text-balance">{item.title}</h2>
                <p className="text-sm font-light leading-relaxed text-text-secondary">{item.lead}</p>
                <p className="text-xs text-white/40">
                  {item.meta}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
