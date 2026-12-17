import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ReactNode } from 'react';
import { ImageResponse } from 'next/og';
import { CAPSULAS, CAPSULA_AREAS, readingMinutes, type Capsula, type CapsulaCover, type CoverNode } from '@/data/capsulas';

/**
 * Portada de cápsula, 1200×630: imagen para compartir, miniatura del índice y
 * cabecera de la página.
 *
 * Estructura editorial fija (cabecera con número y fecha, área, título, bajada y
 * pie con tiempo de lectura) y una ilustración a la derecha que dibuja el
 * esquema de `capsula.cover` en uno de dos estilos:
 * - futurista: piso en perspectiva, caminos de luz y esferas en 3D.
 * - psicodelico: ondas concéntricas que se cruzan alrededor de cada nodo.
 */

export type CoverStyle = 'futurista' | 'psicodelico';
export const COVER_STYLES: CoverStyle[] = ['futurista', 'psicodelico'];
/** Estilo que usa el sitio (elegido por Gerardo, dic 2026). */
export const COVER_STYLE: CoverStyle = 'psicodelico';

export const COVER_SIZE = { width: 1200, height: 630 };
const W = COVER_SIZE.width;
const H = COVER_SIZE.height;

const NIGHT = '#020C17';
const PROFUNDO = '#04213B';
const AQUA = '#00C6BA';
const AQUA_BRIGHT = '#2EE8DC';
const AQUA_DEEP = '#008C84';
const WARM = '#FFB547';
const INK = '#FFFFFF';
const SOFT = 'rgba(255,255,255,0.62)';
const RULE = 'rgba(255,255,255,0.16)';

const MONO = 'JetBrains Mono';
const SANS = 'Inter';

const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

async function loadFonts() {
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

async function loadLogo() {
  const png = await readFile(path.join(process.cwd(), 'abra-blanco.png'));
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** Generador pseudoaleatorio fijo por cápsula, para que la portada no cambie entre builds. */
function seeded(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Escena: el esquema de cada motivo, en coordenadas de un piso 3D       */
/* (X lateral, Z profundidad). La misma escena alimenta los dos estilos. */
/* ------------------------------------------------------------------ */

type Tone = 'origen' | 'a' | 'b' | 'paso' | 'perdida' | 'puente';
type SceneNode = { X: number; Z: number; node: CoverNode; tone: Tone };
type SceneEdge = { from: number; to: number; via?: { X: number; Z: number }; tone: 'luz' | 'calida' | 'fuga' };

function scene(cover: CapsulaCover): { nodes: SceneNode[]; edges: SceneEdge[] } {
  switch (cover.motif) {
    case 'bifurcacion':
      return {
        nodes: [
          { X: 0.15, Z: 3.1, node: cover.caso, tone: 'origen' },
          { X: -2.0, Z: 6.0, node: cover.a, tone: 'a' },
          { X: 2.1, Z: 6.6, node: cover.b, tone: 'b' },
        ],
        edges: [
          { from: 0, to: 1, via: { X: 0.15, Z: 4.6 }, tone: 'luz' },
          { from: 0, to: 2, via: { X: 0.15, Z: 4.6 }, tone: 'calida' },
        ],
      };
    case 'fuga':
      return {
        nodes: [
          { X: -0.5, Z: 3.4, node: cover.pasos[0], tone: 'paso' },
          { X: 0.1, Z: 5.2, node: cover.pasos[1], tone: 'paso' },
          { X: 0.7, Z: 9.5, node: cover.pasos[2], tone: 'paso' },
          { X: 1.45, Z: 3.7, node: cover.perdida, tone: 'perdida' },
        ],
        edges: [
          { from: 0, to: 1, tone: 'luz' },
          { from: 1, to: 2, tone: 'luz' },
          { from: 1, to: 3, tone: 'fuga' },
        ],
      };
    case 'puente':
      return {
        nodes: [
          { X: -1.0, Z: 3.4, node: cover.desde, tone: 'paso' },
          { X: 0.35, Z: 4.9, node: cover.puente, tone: 'puente' },
          { X: 1.8, Z: 7.0, node: cover.hacia, tone: 'paso' },
        ],
        edges: [
          { from: 0, to: 1, tone: 'luz' },
          { from: 1, to: 2, tone: 'luz' },
        ],
      };
  }
}

// Cámara: punto de fuga a la derecha del título, a un tercio de la altura.
const VP = { x: 905, y: 262 };
const CAM_H = 1.55;
const FX = 560;
const FY = 470;
const project = (X: number, Z: number) => ({ x: VP.x + (FX * X) / Z, y: VP.y + (FY * CAM_H) / Z });

const TONE_COLOR: Record<Tone, string> = {
  origen: '#BFF7F3',
  a: AQUA_BRIGHT,
  b: WARM,
  paso: AQUA,
  perdida: WARM,
  puente: AQUA_BRIGHT,
};

function edgePoints(nodes: SceneNode[], e: SceneEdge, steps = 28) {
  const p0 = nodes[e.from];
  const p2 = nodes[e.to];
  const c = e.via ?? { X: (p0.X + p2.X) / 2, Z: (p0.Z + p2.Z) / 2 };
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Bézier cuadrática en el plano del piso, proyectada punto por punto.
    const X = (1 - t) ** 2 * p0.X + 2 * (1 - t) * t * c.X + t ** 2 * p2.X;
    const Z = (1 - t) ** 2 * p0.Z + 2 * (1 - t) * t * c.Z + t ** 2 * p2.Z;
    pts.push(project(X, Z));
  }
  return pts;
}

const polyline = (pts: Array<{ x: number; y: number }>) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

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

type Rect = { x: number; y: number; w: number; h: number };

/**
 * Ubica las etiquetas sin pisarse entre sí ni tapar los nodos: prueba a la
 * derecha, a la izquierda, arriba y abajo de cada nodo y toma la primera libre.
 */
function placeTags(points: Array<{ x: number; y: number; r: number; node: CoverNode }>) {
  const obstacles: Rect[] = points.map((p) => ({ x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 }));
  const placed: Rect[] = [];
  return points.map((p) => {
    const w = Math.max(p.node.label.length * 10.2, p.node.eyebrow.length * 9.6) + 32;
    const h = 60;
    const gap = 14;
    const candidates: Array<{ rect: Rect; align: 'left' | 'right' }> = [];
    for (const dy of [0, -40, 40, -80, 80, -120, 120]) {
      candidates.push({ rect: { x: p.x + p.r + gap, y: p.y - h / 2 + dy, w, h }, align: 'left' });
      candidates.push({ rect: { x: p.x - p.r - gap - w, y: p.y - h / 2 + dy, w, h }, align: 'right' });
    }
    candidates.push({ rect: { x: p.x - w / 2, y: p.y - p.r - gap - h, w, h }, align: 'left' });
    candidates.push({ rect: { x: p.x - w / 2, y: p.y + p.r + gap, w, h }, align: 'left' });
    const inside = (r: Rect) => r.x >= 590 && r.x + r.w <= W - 24 && r.y >= 96 && r.y + r.h <= H - 24;
    const area = (r: Rect, o: Rect) =>
      Math.max(0, Math.min(r.x + r.w, o.x + o.w) - Math.max(r.x, o.x)) * Math.max(0, Math.min(r.y + r.h, o.y + o.h) - Math.max(r.y, o.y));
    // Menor superposición gana; a igualdad, la que está más cerca del nodo (orden de la lista).
    const cost = (r: Rect) => placed.reduce((t, o) => t + area(r, o) * 3, 0) + obstacles.reduce((t, o) => t + area(r, o), 0);
    const valid = candidates.filter((c) => inside(c.rect));
    const pick = (valid.length ? valid : candidates).reduce((best, c) => (cost(c.rect) < cost(best.rect) ? c : best));
    placed.push(pick.rect);
    return pick.align === 'left'
      ? { x: pick.rect.x, y: pick.rect.y, align: 'left' as const }
      : { x: pick.rect.x + pick.rect.w, y: pick.rect.y, align: 'right' as const };
  });
}

/* ----------------------------- Futurista ----------------------------- */

function FuturistaArt({ cover, rand }: { cover: CapsulaCover; rand: () => number }) {
  const { nodes, edges } = scene(cover);
  const zNear = 1.35;
  const zFar = 60;

  const lateral: string[] = [];
  for (let X = -9; X <= 9; X += 0.9) {
    const a = project(X, zNear);
    const b = project(X, zFar);
    lateral.push(`M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`);
  }
  const depth: Array<{ d: string; o: number }> = [];
  for (let Z = zNear; Z < 30; Z *= 1.22) {
    const a = project(-40, Z);
    const b = project(40, Z);
    depth.push({ d: `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`, o: Math.min(0.55, 1.1 / Z) });
  }

  const stars = Array.from({ length: 70 }, () => ({
    x: 560 + rand() * 640,
    y: 20 + rand() * (VP.y - 40),
    r: rand() < 0.15 ? 1.4 : 0.8,
    o: 0.2 + rand() * 0.6,
  }));

  const projected = nodes.map((n) => ({ ...n, p: project(n.X, n.Z), r: 165 / n.Z }));

  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={NIGHT} />
            <stop offset="0.42" stopColor={PROFUNDO} />
            <stop offset="0.43" stopColor={NIGHT} />
            <stop offset="1" stopColor={NIGHT} />
          </linearGradient>
          <radialGradient id="haze" cx={VP.x} cy={VP.y} r="420" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={AQUA} stopOpacity="0.55" />
            <stop offset="0.25" stopColor={AQUA_DEEP} stopOpacity="0.22" />
            <stop offset="1" stopColor={NIGHT} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gridFade" x1="0" y1={VP.y} x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={AQUA} stopOpacity="0" />
            <stop offset="0.25" stopColor={AQUA} stopOpacity="0.28" />
            <stop offset="1" stopColor={AQUA_BRIGHT} stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id="leftFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={NIGHT} stopOpacity="1" />
            <stop offset="0.43" stopColor={NIGHT} stopOpacity="1" />
            <stop offset="0.66" stopColor={NIGHT} stopOpacity="0" />
            <stop offset="1" stopColor={NIGHT} stopOpacity="0" />
          </linearGradient>
          <filter id="blur8" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <filter id="blur3" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          {projected.map((n, i) => (
            <radialGradient key={i} id={`orb${i}`} cx="0.36" cy="0.32" r="0.75">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="0.28" stopColor={TONE_COLOR[n.tone]} stopOpacity="0.95" />
              <stop offset="0.75" stopColor={n.tone === 'b' || n.tone === 'perdida' ? '#7A4A08' : AQUA_DEEP} stopOpacity="0.9" />
              <stop offset="1" stopColor={NIGHT} stopOpacity="1" />
            </radialGradient>
          ))}
        </defs>

        <rect x="0" y="0" width={W} height={H} fill="url(#sky)" />
        <rect x="0" y="0" width={W} height={H} fill="url(#haze)" />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={s.o} />
        ))}
        {/* Anillo en el horizonte */}
        <ellipse cx={VP.x} cy={VP.y - 6} rx="150" ry="150" fill="none" stroke={AQUA} strokeOpacity="0.22" strokeWidth="1" />
        <ellipse cx={VP.x} cy={VP.y - 6} rx="104" ry="104" fill="none" stroke={AQUA_BRIGHT} strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 6" />
        <rect x="0" y={VP.y} width={W} height="1.5" fill={AQUA_BRIGHT} opacity="0.7" />

        {/* Piso */}
        <path d={lateral.join(' ')} stroke="url(#gridFade)" strokeWidth="1" fill="none" />
        {depth.map((l, i) => (
          <path key={i} d={l.d} stroke={AQUA} strokeOpacity={l.o} strokeWidth="1" fill="none" />
        ))}

        {/* Caminos de luz */}
        {edges.map((e, i) => {
          const d = polyline(edgePoints(nodes, e));
          const color = e.tone === 'luz' ? AQUA_BRIGHT : WARM;
          return (
            <g key={i}>
              <path d={d} stroke={color} strokeOpacity="0.55" strokeWidth="14" fill="none" filter="url(#blur8)" strokeLinecap="round" />
              <path
                d={d}
                stroke={color}
                strokeWidth={e.tone === 'fuga' ? 2 : 3}
                strokeDasharray={e.tone === 'fuga' ? '6 8' : undefined}
                fill="none"
                strokeLinecap="round"
              />
              <path d={d} stroke="#FFFFFF" strokeOpacity={e.tone === 'fuga' ? 0 : 0.85} strokeWidth="1" fill="none" />
            </g>
          );
        })}

        {/* Esferas */}
        {projected.map((n, i) => {
          const lift = n.r * 1.15;
          const cx = n.p.x;
          const cy = n.p.y - lift;
          const color = TONE_COLOR[n.tone];
          return (
            <g key={i}>
              <ellipse cx={n.p.x} cy={n.p.y} rx={n.r * 1.3} ry={n.r * 0.32} fill={color} opacity="0.4" filter="url(#blur3)" />
              <ellipse cx={n.p.x} cy={n.p.y} rx={n.r * 2.4} ry={n.r * 0.6} fill="none" stroke={color} strokeOpacity="0.6" strokeWidth="1" />
              <line x1={cx} y1={cy} x2={n.p.x} y2={n.p.y} stroke={color} strokeOpacity="0.5" strokeWidth="1" />
              <circle cx={cx} cy={cy} r={n.r * 1.35} fill={color} opacity="0.28" filter="url(#blur8)" />
              <circle cx={cx} cy={cy} r={n.r} fill={`url(#orb${i})`} />
              <ellipse cx={cx} cy={cy} rx={n.r * 1.55} ry={n.r * 0.38} fill="none" stroke={color} strokeOpacity="0.85" strokeWidth="1.2" />
            </g>
          );
        })}

        <rect x="0" y="0" width={W} height={H} fill="url(#leftFade)" />
      </svg>
      {placeTags(projected.map((n) => ({ x: n.p.x, y: n.p.y - n.r * 1.15, r: n.r * 1.6, node: n.node }))).map((t, i) => (
        <Tag key={i} x={t.x} y={t.y} node={projected[i].node} color={projected[i].tone === 'origen' ? AQUA : TONE_COLOR[projected[i].tone]} align={t.align} />
      ))}
    </>
  );
}

/* ----------------------------- Psicodélico ----------------------------- */

function PsicodelicoArt({ cover }: { cover: CapsulaCover }) {
  const { nodes, edges } = scene(cover);
  // Plano frontal: se usa la misma escena, estirada para llenar el lado derecho.
  const pos = nodes.map((n) => {
    const p = project(n.X, n.Z);
    const x = Math.min(1130, Math.max(700, 640 + (p.x - 640) * 1.12));
    const y = Math.min(520, Math.max(150, 120 + (p.y - VP.y) * 1.25));
    return { ...n, p: { x, y } };
  });
  const palette = [AQUA_BRIGHT, AQUA, AQUA_DEEP, WARM, PROFUNDO];

  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <radialGradient id="blobA" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={AQUA} stopOpacity="0.7" />
            <stop offset="1" stopColor={AQUA} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blobB" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={WARM} stopOpacity="0.55" />
            <stop offset="1" stopColor={WARM} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blobC" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={AQUA_DEEP} stopOpacity="0.8" />
            <stop offset="1" stopColor={AQUA_DEEP} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="leftFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={NIGHT} stopOpacity="1" />
            <stop offset="0.42" stopColor={NIGHT} stopOpacity="0.96" />
            <stop offset="0.62" stopColor={NIGHT} stopOpacity="0" />
            <stop offset="1" stopColor={NIGHT} stopOpacity="0" />
          </linearGradient>
          <filter id="warp" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="70" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill={NIGHT} />
        <circle cx="980" cy="170" r="330" fill="url(#blobA)" />
        <circle cx="1120" cy="520" r="300" fill="url(#blobB)" />
        <circle cx="760" cy="470" r="280" fill="url(#blobC)" />

        <g filter="url(#warp)">
          {pos.map((n, i) =>
            Array.from({ length: 26 }, (_, k) => (
              <circle
                key={`${i}-${k}`}
                cx={n.p.x}
                cy={n.p.y}
                r={10 + k * 15}
                fill="none"
                stroke={palette[(k + i * 2) % palette.length]}
                strokeOpacity={Math.max(0.08, 0.75 - k * 0.026)}
                strokeWidth={k % 3 === 0 ? 3 : 1.4}
              />
            ))
          )}
        </g>

        {edges.map((e, i) => {
          const a = pos[e.from].p;
          const b = pos[e.to].p;
          const color = e.tone === 'luz' ? AQUA_BRIGHT : WARM;
          const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.25;
          const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.25;
          const d = `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
          return (
            <g key={i}>
              <path d={d} stroke={color} strokeOpacity="0.6" strokeWidth="16" fill="none" filter="url(#soft)" />
              <path d={d} stroke={color} strokeWidth="3" fill="none" strokeDasharray={e.tone === 'fuga' ? '6 8' : undefined} strokeLinecap="round" />
            </g>
          );
        })}

        {pos.map((n, i) => (
          <g key={i}>
            <circle cx={n.p.x} cy={n.p.y} r="26" fill={TONE_COLOR[n.tone]} opacity="0.45" filter="url(#soft)" />
            <circle cx={n.p.x} cy={n.p.y} r="9" fill={NIGHT} stroke={TONE_COLOR[n.tone]} strokeWidth="3" />
          </g>
        ))}

        <rect x="0" y="0" width={W} height={H} fill="url(#leftFade)" />
      </svg>
      {placeTags(pos.map((n) => ({ x: n.p.x, y: n.p.y, r: 22, node: n.node }))).map((t, i) => (
        <Tag key={i} x={t.x} y={t.y} node={pos[i].node} color={pos[i].tone === 'origen' ? AQUA : TONE_COLOR[pos[i].tone]} align={t.align} />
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

export async function renderCapsulaCover(capsula: Capsula, style: CoverStyle = COVER_STYLE) {
  const [fonts, logo] = await Promise.all([loadFonts(), loadLogo()]);
  const cover = capsula.cover;
  const rand = seeded(capsula.slug);

  return new ImageResponse(
    (
      <Frame capsula={capsula} logo={logo}>
        {cover && style === 'futurista' && <FuturistaArt cover={cover} rand={rand} />}
        {cover && style === 'psicodelico' && <PsicodelicoArt cover={cover} />}
        {!cover && (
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
