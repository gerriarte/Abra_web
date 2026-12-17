import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ReactNode } from 'react';
import { ImageResponse } from 'next/og';
import { CAPSULA_AREAS, type Capsula, type CapsulaCover, type CoverNode } from '@/data/capsulas';

/**
 * Portada de cápsula, 1200×630 (sirve como imagen para compartir, miniatura del
 * índice y cabecera de la página). Fondo Night, título en Inter Light, etiquetas
 * en JetBrains Mono y un esquema a la derecha según `capsula.cover.motif`.
 * Acento aqua en dos elementos como máximo.
 */

export const COVER_SIZE = { width: 1200, height: 630 };

const NIGHT = '#020C17';
const SURFACE = '#031525';
const APERTURA = '#0A2D4D';
const AQUA = '#00C6BA';
const INK = '#FFFFFF';
const SOFT = 'rgba(255,255,255,0.55)';
const RULE = 'rgba(255,255,255,0.14)';
const LINE = 'rgba(255,255,255,0.45)';

const MONO = 'JetBrains Mono';
const SANS = 'Inter';

const fontDir = path.join(process.cwd(), 'assets/fonts');

async function loadFonts() {
  const file = (name: string) => readFile(path.join(fontDir, name));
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

/* ---------- Primitivas del esquema (coordenadas absolutas del lienzo) ---------- */

type Box = { x: number; y: number; w: number; h: number };
type Tone = 'base' | 'hub' | 'focal' | 'lost';

function Node({ box, node, tone = 'base' }: { box: Box; node: CoverNode; tone?: Tone }) {
  const styles: Record<Tone, { bg: string; border: string; eyebrow: string; label: string; shadow?: string; dashed?: boolean }> = {
    base: { bg: SURFACE, border: RULE, eyebrow: SOFT, label: INK },
    hub: { bg: APERTURA, border: 'rgba(255,255,255,0.22)', eyebrow: SOFT, label: INK },
    focal: { bg: 'rgba(0,198,186,0.10)', border: AQUA, eyebrow: AQUA, label: INK, shadow: '0 0 28px rgba(0,198,186,0.30)' },
    lost: { bg: NIGHT, border: 'rgba(255,255,255,0.30)', eyebrow: SOFT, label: 'rgba(255,255,255,0.75)', dashed: true },
  };
  const s = styles[tone];
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 20px',
        borderRadius: 10,
        background: s.bg,
        border: `1.5px ${s.dashed ? 'dashed' : 'solid'} ${s.border}`,
        ...(s.shadow ? { boxShadow: s.shadow } : {}),
      }}
    >
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 12, letterSpacing: '0.2em', color: s.eyebrow, textTransform: 'uppercase' }}>
        {node.eyebrow}
      </div>
      <div style={{ marginTop: 8, fontFamily: SANS, fontWeight: 500, fontSize: 21, letterSpacing: '-0.02em', color: s.label, lineHeight: 1.15 }}>
        {node.label}
      </div>
    </div>
  );
}

/** Capa SVG para los conectores. Las flechas son triángulos para no depender de markers. */
function Wires({ children }: { children: ReactNode }) {
  return (
    <svg
      width={COVER_SIZE.width}
      height={COVER_SIZE.height}
      viewBox={`0 0 ${COVER_SIZE.width} ${COVER_SIZE.height}`}
      style={{ position: 'absolute', left: 0, top: 0 }}
    >
      {children}
    </svg>
  );
}

function arrowRight(x: number, y: number, color = LINE) {
  return <path d={`M${x - 9} ${y - 5} L${x} ${y} L${x - 9} ${y + 5} Z`} fill={color} />;
}
function arrowDown(x: number, y: number, color = LINE) {
  return <path d={`M${x - 5} ${y - 9} L${x} ${y} L${x + 5} ${y - 9} Z`} fill={color} />;
}

/* ---------- Motivos ---------- */

const PANEL = { x: 640, w: 496 };

function Bifurcacion({ cover }: { cover: Extract<CapsulaCover, { motif: 'bifurcacion' }> }) {
  const caso: Box = { x: PANEL.x, y: 251, w: 196, h: 92 };
  const a: Box = { x: 900, y: 132, w: 236, h: 92 };
  const b: Box = { x: 900, y: 370, w: 236, h: 92 };
  const cy = caso.y + caso.h / 2;
  const ay = a.y + a.h / 2;
  const by = b.y + b.h / 2;
  const sx = 864; // punto donde se abre el camino
  return (
    <>
      <Wires>
        <path d={`M${caso.x + caso.w} ${cy} H${sx}`} stroke={LINE} strokeWidth={1.5} fill="none" />
        <path d={`M${sx} ${cy} V${ay + 12} Q${sx} ${ay} ${sx + 12} ${ay} H${a.x - 2}`} stroke={LINE} strokeWidth={1.5} fill="none" />
        <path d={`M${sx} ${cy} V${by - 12} Q${sx} ${by} ${sx + 12} ${by} H${b.x - 2}`} stroke={LINE} strokeWidth={1.5} fill="none" />
        {arrowRight(a.x - 1, ay)}
        {arrowRight(b.x - 1, by)}
        <circle cx={sx} cy={cy} r={5} fill={INK} />
      </Wires>
      <Node box={caso} node={cover.caso} tone="hub" />
      <Node box={a} node={cover.a} tone="focal" />
      <Node box={b} node={cover.b} tone="focal" />
    </>
  );
}

function Fuga({ cover }: { cover: Extract<CapsulaCover, { motif: 'fuga' }> }) {
  const w = 152;
  const gap = (PANEL.w - w * 3) / 2;
  const y = 170;
  const h = 92;
  const boxes: Box[] = [0, 1, 2].map((i) => ({ x: PANEL.x + i * (w + gap), y, w, h }));
  const lost: Box = { x: boxes[1].x - 30, y: 364, w: w + 60, h: 92 };
  const cy = y + h / 2;
  const mx = boxes[1].x + w / 2;
  return (
    <>
      <Wires>
        {[0, 1].map((i) => (
          <g key={i}>
            <path d={`M${boxes[i].x + w} ${cy} H${boxes[i + 1].x - 2}`} stroke={LINE} strokeWidth={1.5} fill="none" />
            {arrowRight(boxes[i + 1].x - 1, cy)}
          </g>
        ))}
        <path d={`M${mx} ${y + h} V${lost.y - 2}`} stroke={AQUA} strokeWidth={1.5} strokeDasharray="5 6" fill="none" />
        {arrowDown(mx, lost.y - 1, AQUA)}
      </Wires>
      {boxes.map((box, i) => (
        <Node key={i} box={box} node={cover.pasos[i]} />
      ))}
      <Node box={lost} node={cover.perdida} tone="focal" />
    </>
  );
}

function Puente({ cover }: { cover: Extract<CapsulaCover, { motif: 'puente' }> }) {
  const side = 140;
  const mid = 168;
  const gap = (PANEL.w - side * 2 - mid) / 2;
  const desde: Box = { x: PANEL.x, y: 262, w: side, h: 92 };
  const puente: Box = { x: PANEL.x + side + gap, y: 242, w: mid, h: 132 };
  const hacia: Box = { x: PANEL.x + side + gap + mid + gap, y: 262, w: side, h: 92 };
  const cy = 308;
  return (
    <>
      <Wires>
        <path d={`M${desde.x + side} ${cy} H${puente.x - 2}`} stroke={LINE} strokeWidth={1.5} fill="none" />
        {arrowRight(puente.x - 1, cy)}
        <path d={`M${puente.x + mid} ${cy} H${hacia.x - 2}`} stroke={LINE} strokeWidth={1.5} fill="none" />
        {arrowRight(hacia.x - 1, cy)}
      </Wires>
      <Node box={desde} node={cover.desde} />
      <Node box={puente} node={cover.puente} tone="focal" />
      <Node box={hacia} node={cover.hacia} />
    </>
  );
}

function Diagram({ cover }: { cover: CapsulaCover }) {
  switch (cover.motif) {
    case 'bifurcacion':
      return <Bifurcacion cover={cover} />;
    case 'fuga':
      return <Fuga cover={cover} />;
    case 'puente':
      return <Puente cover={cover} />;
  }
}

/* ---------- Portada ---------- */

function titleSize(title: string, hasDiagram: boolean) {
  const len = title.length;
  if (!hasDiagram) return len > 70 ? 60 : 68;
  if (len > 80) return 44;
  if (len > 60) return 50;
  return 56;
}

export async function renderCapsulaCover(capsula: Capsula) {
  const [fonts, logo] = await Promise.all([loadFonts(), loadLogo()]);
  const cover = capsula.cover;
  const textWidth = cover ? 532 : 960;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: NIGHT,
          backgroundImage: `radial-gradient(circle at 88% 18%, rgba(0,198,186,0.16), rgba(2,12,23,0) 45%), radial-gradient(circle, rgba(255,255,255,0.09) 1px, rgba(2,12,23,0) 1.5px)`,
          backgroundSize: '1200px 630px, 24px 24px',
          backgroundRepeat: 'no-repeat, repeat',
          fontFamily: SANS,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 64,
            top: 64,
            bottom: 64,
            width: textWidth,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontFamily: MONO, fontWeight: 700, fontSize: 15, letterSpacing: '0.28em', color: AQUA }}>
              {`CÁPSULA · ${CAPSULA_AREAS[capsula.area].toUpperCase()}`}
            </div>
            <div
              style={{
                marginTop: 28,
                fontWeight: 300,
                fontSize: titleSize(capsula.title, Boolean(cover)),
                lineHeight: 1.1,
                letterSpacing: '-0.035em',
                color: INK,
                textWrap: 'balance',
              }}
            >
              {capsula.title}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo acepta <img> */}
            <img src={logo} width={118} height={35} alt="" />
            <div style={{ marginLeft: 20, paddingLeft: 20, borderLeft: `1px solid ${RULE}`, fontFamily: MONO, fontSize: 14, letterSpacing: '0.12em', color: SOFT }}>
              abralatam.com/capsulas
            </div>
          </div>
        </div>

        {cover && <Diagram cover={cover} />}

        {cover?.nota && (
          <div
            style={{
              position: 'absolute',
              left: PANEL.x,
              width: PANEL.w,
              bottom: 64,
              display: 'flex',
              justifyContent: 'flex-end',
              fontFamily: MONO,
              fontSize: 13,
              letterSpacing: '0.18em',
              color: SOFT,
              textTransform: 'uppercase',
            }}
          >
            {cover.nota}
          </div>
        )}
      </div>
    ),
    { ...COVER_SIZE, fonts }
  );
}
