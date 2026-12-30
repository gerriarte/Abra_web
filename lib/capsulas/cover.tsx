import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ReactNode } from 'react';
import { ImageResponse } from 'next/og';
import { CAPSULAS, CAPSULA_AREAS, readingMinutes, type Capsula, type CapsulaCover, type CoverNode } from '@/data/capsulas';
import { AQUA, AQUA_BRIGHT, AQUA_DEEP, NIGHT, PROFUNDO, WARM, escena } from './escenas';

/**
 * Portada de cápsula, 1200×630: imagen para compartir, miniatura del índice y
 * cabecera de la página.
 *
 * Estructura editorial fija (cabecera con número y fecha, área, título, bajada y
 * pie con tiempo de lectura) y, a la derecha, la escena de `capsula.cover`: una
 * ilustración propia del tema (lib/capsulas/escenas.tsx) en estilo psicodélico,
 * con el contorno del objeto repetido en ondas que se deforman alrededor.
 */

export const COVER_SIZE = { width: 1200, height: 630 };
const W = COVER_SIZE.width;
const H = COVER_SIZE.height;

const INK = '#FFFFFF';
const SOFT = 'rgba(255,255,255,0.62)';
const RULE = 'rgba(255,255,255,0.16)';

const MONO = 'JetBrains Mono';
const SANS = 'Inter';

const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

export async function loadFonts() {
  const dir = path.join(process.cwd(), 'assets/fonts');
  const file = (name: string) => readFile(path.join(dir, name));
  const [light, regular, medium, mono, monoBold] = await Promise.all([
    file('inter-latin-300-normal.woff'),
    file('inter-latin-400-normal.woff'),
    file('inter-latin-500-normal.woff'),
    file('jetbrains-mono-latin-400-normal.woff'),
    file('jetbrains-mono-latin-700-normal.woff'),
  ]);
  return [
    { name: SANS, data: light, weight: 300 as const, style: 'normal' as const },
    { name: SANS, data: regular, weight: 400 as const, style: 'normal' as const },
    { name: SANS, data: medium, weight: 500 as const, style: 'normal' as const },
    { name: MONO, data: mono, weight: 400 as const, style: 'normal' as const },
    { name: MONO, data: monoBold, weight: 700 as const, style: 'normal' as const },
  ];
}

export async function loadLogo() {
  const png = await readFile(path.join(process.cwd(), 'abra-blanco.png'));
  return `data:image/png;base64,${png.toString('base64')}`;
}

/* ----------------------------- Etiquetas ----------------------------- */

function Tag({ x, y, node, color, align = 'left' }: { x: number; y: number; node: CoverNode; color: string; align?: 'left' | 'right' }) {
  const box = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'left' ? 'flex-start' : 'flex-end',
        padding: '9px 13px',
        background: 'rgba(2,12,23,0.78)',
        border: `1px solid ${RULE}`,
        borderLeft: align === 'left' ? `2px solid ${color}` : `1px solid ${RULE}`,
        borderRight: align === 'right' ? `2px solid ${color}` : `1px solid ${RULE}`,
      }}
    >
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 11, letterSpacing: '0.22em', color, textTransform: 'uppercase' }}>
        {node.eyebrow}
      </div>
      <div style={{ marginTop: 4, fontFamily: SANS, fontWeight: 500, fontSize: 18, letterSpacing: '-0.01em', color: INK }}>
        {node.label}
      </div>
    </div>
  );
  // Alineada a la derecha: un contenedor que termina en x empuja la etiqueta contra ese borde.
  return align === 'left' ? (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex' }}>{box}</div>
  ) : (
    <div style={{ position: 'absolute', left: 0, top: y, width: x, display: 'flex', justifyContent: 'flex-end' }}>{box}</div>
  );
}

/** Ancho aproximado de una etiqueta, para que no invada la columna del título ni se salga del borde. */
function tagX(x: number, align: 'left' | 'right', node: CoverNode) {
  const w = Math.max(node.label.length * 10.2, node.eyebrow.length * 9.6) + 32;
  const min = 616;
  const max = W - 16;
  return align === 'right' ? Math.min(max, Math.max(x, min + w)) : Math.max(min, Math.min(x, max - w));
}

/* ----------------------------- Ilustración ----------------------------- */

/**
 * Lado derecho de la portada: fondo de manchas de color, el contorno de la
 * escena repetido en ondas que se deforman (la firma psicodélica) y, encima,
 * el objeto de la escena dibujado con líneas de luz.
 */
function Art({ cover }: { cover: CapsulaCover }) {
  const e = escena(cover);
  const palette = [AQUA_BRIGHT, AQUA, AQUA_DEEP, WARM, PROFUNDO];
  const ecos = 22;

  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <radialGradient id="blobA" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={AQUA} stopOpacity="0.6" />
            <stop offset="1" stopColor={AQUA} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blobB" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={WARM} stopOpacity="0.45" />
            <stop offset="1" stopColor={WARM} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blobC" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={AQUA_DEEP} stopOpacity="0.8" />
            <stop offset="1" stopColor={AQUA_DEEP} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="leftFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={NIGHT} stopOpacity="1" />
            <stop offset="0.42" stopColor={NIGHT} stopOpacity="0.96" />
            <stop offset="0.6" stopColor={NIGHT} stopOpacity="0" />
            <stop offset="1" stopColor={NIGHT} stopOpacity="0" />
          </linearGradient>
          <filter id="warp" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="55" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill={NIGHT} />
        <circle cx="980" cy="170" r="330" fill="url(#blobA)" />
        <circle cx="1120" cy="540" r="300" fill="url(#blobB)" />
        <circle cx="760" cy="470" r="280" fill="url(#blobC)" />

        {/* Ecos del contorno de la escena, cada vez más grandes */}
        <g filter="url(#warp)">
          {Array.from({ length: ecos }, (_, k) => {
            const s = 1.12 + k * 0.16;
            return (
              <path
                key={k}
                d={e.halo}
                transform={`translate(${e.centro.x} ${e.centro.y}) scale(${s}) translate(${-e.centro.x} ${-e.centro.y})`}
                fill="none"
                stroke={palette[k % palette.length]}
                strokeOpacity={Math.max(0.1, 0.7 - k * 0.028)}
                strokeWidth={(k % 3 === 0 ? 3 : 1.4) / s}
                strokeLinejoin="round"
              />
            );
          })}
        </g>

        {e.art}

        <rect x="0" y="0" width={W} height={H} fill="url(#leftFade)" />
      </svg>
      {e.tags.map((t, i) => (
        <Tag key={i} x={tagX(t.x, t.align, t.node)} y={t.y} node={t.node} color={t.color} align={t.align} />
      ))}
    </>
  );
}

/* ----------------------------- Portada ----------------------------- */

function titleSize(title: string) {
  const len = title.length;
  if (len > 80) return 46;
  if (len > 60) return 52;
  return 58;
}

function Frame({ capsula, logo, children }: { capsula: Capsula; logo: string; children: ReactNode }) {
  const numero = CAPSULAS.length - CAPSULAS.findIndex((c) => c.slug === capsula.slug);
  const [y, m] = capsula.datePublished.split('-');
  const fecha = `${MESES[Number(m) - 1]} ${y}`;
  const bajada = capsula.cover?.nota;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: NIGHT, fontFamily: SANS }}>
      {children}

      {/* Cabecera */}
      <div style={{ position: 'absolute', left: 64, right: 64, top: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${RULE}` }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo acepta <img> */}
          <img src={logo} width={74} height={22} alt="" />
          <div style={{ marginLeft: 16, fontFamily: MONO, fontWeight: 700, fontSize: 12, letterSpacing: '0.3em', color: SOFT }}>CÁPSULAS</div>
        </div>
        <div style={{ display: 'flex', fontFamily: MONO, fontSize: 12, letterSpacing: '0.22em', color: SOFT }}>
          {`Nº ${String(numero).padStart(2, '0')}  ·  ${fecha}`}
        </div>
      </div>

      {/* Texto */}
      <div style={{ position: 'absolute', left: 64, top: 122, width: 540, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 28, height: 2, background: AQUA, marginRight: 14 }} />
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 14, letterSpacing: '0.28em', color: AQUA }}>
            {CAPSULA_AREAS[capsula.area].toUpperCase()}
          </div>
        </div>
        <div
          style={{
            marginTop: 26,
            fontWeight: 300,
            fontSize: titleSize(capsula.title),
            lineHeight: 1.06,
            letterSpacing: '-0.04em',
            color: INK,
            textWrap: 'balance',
          }}
        >
          {capsula.title}
        </div>
        {bajada && (
          <div style={{ marginTop: 26, display: 'flex', fontWeight: 300, fontSize: 21, lineHeight: 1.35, color: SOFT, maxWidth: 440 }}>
            {`${bajada}.`}
          </div>
        )}
      </div>

      {/* Pie */}
      <div style={{ position: 'absolute', left: 64, bottom: 40, width: 480, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${RULE}` }}>
        <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.22em', color: SOFT }}>{`LECTURA DE ${readingMinutes(capsula)} MIN`}</div>
        <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '0.12em', color: SOFT }}>abralatam.com</div>
      </div>
    </div>
  );
}

export async function renderCapsulaCover(capsula: Capsula) {
  const [fonts, logo] = await Promise.all([loadFonts(), loadLogo()]);
  const cover = capsula.cover;

  return new ImageResponse(
    (
      <Frame capsula={capsula} logo={logo}>
        {cover ? (
          <Art cover={cover} />
        ) : (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: W,
              height: H,
              display: 'flex',
              backgroundImage: 'radial-gradient(circle at 85% 30%, rgba(0,198,186,0.35), rgba(2,12,23,0) 50%)',
            }}
          />
        )}
      </Frame>
    ),
    { ...COVER_SIZE, fonts }
  );
}
