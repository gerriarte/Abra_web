import type { ReactElement } from 'react';
import { ImageResponse } from 'next/og';
import type { Capsula, CapsulaFigura, FiguraFormato } from '@/data/capsulas';
import { capsulaFiguras } from '@/data/capsulas';
import { loadFonts, loadLogo } from './cover';
import { AQUA, NIGHT, WARM } from './escenas';

/**
 * Figuras de las cápsulas: diagramas que van en el medio del texto.
 *
 * Gramática (skill abra-diagramas, sobre diagram-design):
 * - La forma dice qué es cada cosa: óvalo = inicio o final, rombo = decisión,
 *   caja = acción, caja punteada = causa.
 * - El color tiene un solo significado: aqua = camino esperado (y como mucho
 *   dos elementos focales con brillo), cálido = camino que sale mal. Todo lo
 *   demás va en blanco con poca opacidad.
 * - Flechas ortogonales, rótulos cortos en mono sobre una máscara del color
 *   del fondo, grilla de 4, mucho aire.
 *
 * Cada figura se arma en dos formatos (ancho para pantalla grande, alto para
 * el celular, con letra más grande) y se dibuja al doble de tamaño (K) para
 * que se vea nítida. El plano (nodos, flechas y rótulos) se calcula en
 * unidades lógicas; las alturas de las cajas salen del largo de cada texto.
 * Para sumar un tipo: su variante en `CapsulaFigura` (data/capsulas.ts), su
 * texto alternativo en `capsulaFiguraAlt` y aquí su función de plano.
 */

const K = 2;
const u = (n: number) => Math.round(n * K * 100) / 100;

const SURFACE = '#031525';
const INK = '#FFFFFF';
const MUTED = 'rgba(255,255,255,0.65)';
const SOFT = 'rgba(255,255,255,0.50)';
const LINE = 'rgba(255,255,255,0.55)';
const RULE = 'rgba(255,255,255,0.12)';
const BORDE = 'rgba(255,255,255,0.22)';
const AQUA_TINT = 'rgba(0,198,186,0.10)';
const WARM_TINT = 'rgba(255,181,71,0.08)';

const MONO = 'JetBrains Mono';
const SANS = 'Inter';

type Medidas = {
  W: number;
  P: number;
  /** Letra de nodo, rótulo de flecha, cabecera (eyebrow), título y remate. */
  fs: number;
  fl: number;
  fe: number;
  ft: number;
  fr: number;
  /** Relleno interior de las cajas. */
  px: number;
  py: number;
  /** Largo de una flecha entre nodos. */
  A: number;
};

const MEDIDAS: Record<FiguraFormato, Medidas> = {
  ancho: { W: 880, P: 48, fs: 19, fl: 11, fe: 12, ft: 34, fr: 17, px: 16, py: 14, A: 48 },
  alto: { W: 600, P: 32, fs: 26, fl: 14, fe: 15, ft: 40, fr: 22, px: 18, py: 16, A: 60 },
};

const r4 = (n: number) => Math.ceil(n / 4) * 4;

/** Líneas que ocupa un texto en un ancho dado (aproximado para Inter 500). */
function lineas(texto: string, ancho: number, fs: number, factor = 0.55) {
  const palabras = texto.split(' ');
  let n = 1;
  let actual = 0;
  for (const p of palabras) {
    const w = (p.length + 1) * fs * factor;
    if (actual + w > ancho && actual > 0) {
      n++;
      actual = w;
    } else actual += w;
  }
  return n;
}

/* ----------------------------- Plano ----------------------------- */

type Tono = 'neutro' | 'bien' | 'mal';
type Forma = 'ovalo' | 'caja' | 'rombo' | 'causa';

type Nodo = {
  x: number;
  y: number;
  w: number;
  h: number;
  forma: Forma;
  texto: string;
  tono: Tono;
  foco?: boolean;
  /** Rótulo chico arriba del texto (solo en la causa). */
  ojo?: string;
  /** Ancho útil para el texto (en el rombo es menor que el de la forma). */
  tw: number;
};

type Flecha = { pts: Array<[number, number]>; tono: Tono; punta?: boolean };
type Rotulo = { x: number; y: number; texto: string; tono: Tono };

type Plano = { alto: number; nodos: Nodo[]; flechas: Flecha[]; rotulos: Rotulo[] };

function altoTexto(m: Medidas, texto: string, ancho: number) {
  return lineas(texto, ancho, m.fs) * m.fs * 1.22;
}

function caja(m: Medidas, forma: Forma, x: number, y: number, w: number, texto: string, tono: Tono, extra: Partial<Nodo> = {}): Nodo {
  const tw = w - m.px * 2 - (forma === 'ovalo' ? m.px : 0);
  const ojo = extra.ojo ? m.fl * 1.6 + 4 : 0;
  const min = forma === 'ovalo' ? m.fs * 2.9 : m.fs * 3;
  const h = r4(Math.max(min, altoTexto(m, texto, tw) + ojo + m.py * 2));
  return { x, y, w, h, forma, texto, tono, tw, ...extra };
}

function rombo(m: Medidas, cx: number, y: number, w: number, texto: string, foco?: boolean): Nodo {
  const tw = w * 0.6;
  const h = r4(Math.max(m.fs * 5.6, altoTexto(m, texto, tw) * 2 + m.py * 2));
  return { x: cx - w / 2, y, w, h, forma: 'rombo', texto, tono: foco ? 'bien' : 'neutro', foco, tw };
}

function planoDecision(f: Extract<CapsulaFigura, { tipo: 'decision' }>, m: Medidas): Plano {
  const x0 = m.P;
  const ancho = m.W === MEDIDAS.ancho.W;
  const col = ancho ? 400 : 312;
  const rw = ancho ? 300 : 288;
  const enlace = ancho ? 72 : 44;
  const cx = x0 + col / 2;
  const ex = cx + rw / 2 + enlace;
  const ew = m.W - m.P - ex;
  const ow = ancho ? 280 : 300;

  const nodos: Nodo[] = [];
  const flechas: Flecha[] = [];
  const rotulos: Rotulo[] = [];

  let y = 0;
  const inicio = caja(m, 'ovalo', cx - ow / 2, y, ow, f.entrada, 'neutro');
  nodos.push(inicio);
  y += inicio.h;

  f.pasos.forEach((p) => {
    const top = y + m.A;
    flechas.push({ pts: [[cx, y], [cx, top]], tono: 'neutro', punta: true });
    const d = rombo(m, cx, top, rw, p.pregunta, p.foco);
    nodos.push(d);
    const mid = top + d.h / 2;
    const salida = caja(m, 'caja', ex, 0, ew, p.salida, 'neutro');
    salida.y = mid - salida.h / 2;
    nodos.push(salida);
    flechas.push({ pts: [[cx + rw / 2, mid], [ex, mid]], tono: 'neutro', punta: true });
    rotulos.push({ x: cx + rw / 2 + enlace / 2, y: mid - m.fl * 1.3, texto: p.sale === 'si' ? 'SÍ' : 'NO', tono: 'neutro' });
    y = top + d.h;
    // la respuesta contraria sigue hacia abajo, con su rótulo al lado de la flecha
    rotulos.push({ x: cx + 30, y: y + m.A / 2, texto: p.sale === 'si' ? 'NO' : 'SÍ', tono: 'neutro' });
  });

  const ftop = y + m.A;
  flechas.push({ pts: [[cx, y], [cx, ftop]], tono: 'bien', punta: true });
  const fin = caja(m, 'ovalo', cx - ow / 2, ftop, ow, f.final, 'bien', { foco: true });
  nodos.push(fin);

  return { alto: ftop + fin.h, nodos, flechas, rotulos };
}

function planoCaminos(f: Extract<CapsulaFigura, { tipo: 'caminos' }>, m: Medidas): Plano {
  const x0 = m.P;
  const interior = m.W - m.P * 2;
  const ancho = m.W === MEDIDAS.ancho.W;
  const gap = ancho ? 48 : 24;
  const colW = (interior - gap) / 2;
  const nw = ancho ? 280 : colW;
  const cx = m.W / 2;
  const cols = [x0 + colW / 2, x0 + colW + gap + colW / 2];
  const tonos = f.caminos.map((c) => (c.tono === 'mal' ? 'mal' : 'bien') as Tono);

  const nodos: Nodo[] = [];
  const flechas: Flecha[] = [];
  const rotulos: Rotulo[] = [];

  const ow = ancho ? 320 : 400;
  const inicio = caja(m, 'ovalo', cx - ow / 2, 0, ow, f.inicio, 'neutro');
  nodos.push(inicio);
  let y = inicio.h;

  if (f.causa) {
    const top = y + m.A;
    flechas.push({ pts: [[cx, y], [cx, top]], tono: 'neutro', punta: true });
    const cw = ancho ? 340 : 420;
    const c = caja(m, 'causa', cx - cw / 2, top, cw, f.causa, 'neutro', { ojo: 'La causa' });
    nodos.push(c);
    y = top + c.h;
  }

  // bifurcación: baja, abre a las dos columnas y cae con el rótulo de cada camino
  const codo = y + 24;
  const caida = m.fl * 3 + 40;
  const llega = codo + caida;
  f.caminos.forEach((c, i) => {
    flechas.push({ pts: [[cx, y], [cx, codo], [cols[i], codo], [cols[i], llega]], tono: tonos[i], punta: true });
    rotulos.push({ x: cols[i], y: codo + caida / 2, texto: c.titulo.toUpperCase(), tono: tonos[i] });
  });

  // filas alineadas entre columnas
  const filas = Math.max(...f.caminos.map((c) => c.pasos.length));
  let fy = llega;
  for (let r = 0; r <= filas; r++) {
    const fila = f.caminos.map((c, i) => {
      const esFinal = r === c.pasos.length;
      if (r > c.pasos.length) return undefined;
      const texto = esFinal ? c.resultado : c.pasos[r];
      return caja(m, esFinal ? 'ovalo' : 'caja', cols[i] - nw / 2, fy, nw, texto, esFinal ? tonos[i] : 'neutro', {
        foco: esFinal && tonos[i] === 'bien',
      });
    });
    const h = Math.max(...fila.map((n) => n?.h ?? 0));
    fila.forEach((n, i) => {
      if (!n) return;
      n.h = h;
      nodos.push(n);
      if (r < f.caminos[i].pasos.length) {
        flechas.push({ pts: [[cols[i], fy + h], [cols[i], fy + h + m.A]], tono: tonos[i], punta: true });
      }
    });
    fy += h + m.A;
  }

  return { alto: fy - m.A, nodos, flechas, rotulos };
}

/* ----------------------------- Dibujo ----------------------------- */

const colorTono = (t: Tono) => (t === 'bien' ? AQUA : t === 'mal' ? WARM : LINE);

/** Flechas y formas como elementos SVG sueltos (dentro de <svg> no van componentes ni fragmentos). */
function formas(plano: Plano, dy: number): ReactElement[] {
  const arrow = (fl: Flecha, i: number) => {
    const pts = fl.pts.map(([x, y]) => [x, y + dy] as [number, number]);
    const [x1, y1] = pts[pts.length - 2];
    const [x2, y2] = pts[pts.length - 1];
    const c = colorTono(fl.tono);
    const L = 9;
    const H = 5.5;
    const dx = Math.sign(x2 - x1);
    const dyy = Math.sign(y2 - y1);
    // la línea termina donde empieza la punta
    const fin: [number, number] = [x2 - dx * L, y2 - dyy * L];
    const d = [...pts.slice(0, -1), fin].map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ');
    const punta = dx
      ? `${x2},${y2} ${x2 - dx * L},${y2 - H} ${x2 - dx * L},${y2 + H}`
      : `${x2},${y2} ${x2 - H},${y2 - dyy * L} ${x2 + H},${y2 - dyy * L}`;
    return (
      <g key={`f${i}`}>
        <path d={d} stroke={c} strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {fl.punta && <polygon points={punta} fill={c} />}
      </g>
    );
  };

  const forma = (n: Nodo, i: number) => {
    const y = n.y + dy;
    const trazo = n.tono === 'neutro' ? BORDE : colorTono(n.tono);
    const relleno = n.foco ? AQUA_TINT : n.tono === 'mal' ? WARM_TINT : SURFACE;
    const ancho = n.foco || n.tono !== 'neutro' ? 2 : 1.5;
    let el: ReactElement;
    let halo: ReactElement | null = null;
    if (n.forma === 'rombo') {
      const cx = n.x + n.w / 2;
      const cy = y + n.h / 2;
      const pts = `${cx},${y} ${n.x + n.w},${cy} ${cx},${y + n.h} ${n.x},${cy}`;
      el = <polygon points={pts} fill={relleno} stroke={trazo} strokeWidth={ancho} strokeLinejoin="round" />;
      if (n.foco) halo = <polygon points={pts} fill="none" stroke={AQUA} strokeWidth="10" strokeOpacity="0.35" filter="url(#glow)" />;
    } else {
      const rx = n.forma === 'ovalo' ? n.h / 2 : 8;
      el = (
        <rect
          x={n.x}
          y={y}
          width={n.w}
          height={n.h}
          rx={rx}
          fill={n.forma === 'causa' ? NIGHT : relleno}
          stroke={n.forma === 'causa' ? MUTED : trazo}
          strokeWidth={ancho}
          strokeDasharray={n.forma === 'causa' ? '7 6' : undefined}
        />
      );
      if (n.foco) halo = <rect x={n.x} y={y} width={n.w} height={n.h} rx={rx} fill="none" stroke={AQUA} strokeWidth="10" strokeOpacity="0.35" filter="url(#glow)" />;
    }
    return (
      <g key={`n${i}`}>
        {halo}
        {el}
      </g>
    );
  };

  return [...plano.flechas.map(arrow), ...plano.nodos.map(forma)];
}

function Textos({ m, plano, dy }: { m: Medidas; plano: Plano; dy: number }) {
  return (
    <>
      {plano.nodos.map((n, i) => (
        <div
          key={`t${i}`}
          style={{
            position: 'absolute',
            left: u(n.x + (n.w - n.tw) / 2),
            top: u(n.y + dy),
            width: u(n.tw),
            height: u(n.h),
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          {n.ojo && (
            <div
              style={{
                display: 'flex',
                marginBottom: u(6),
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: u(m.fl),
                letterSpacing: '0.2em',
                color: SOFT,
                textTransform: 'uppercase',
              }}
            >
              {n.ojo}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              fontFamily: SANS,
              fontWeight: 500,
              fontSize: u(m.fs),
              lineHeight: 1.22,
              letterSpacing: '-0.02em',
              color: n.forma === 'causa' ? MUTED : INK,
              textWrap: 'balance',
            }}
          >
            {n.texto}
          </div>
        </div>
      ))}
      {plano.rotulos.map((r, i) => (
        <div
          key={`r${i}`}
          style={{
            position: 'absolute',
            left: u(r.x - 200),
            top: u(r.y + dy - m.fl * 0.9),
            width: u(400),
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              padding: `${u(3)}px ${u(8)}px`,
              background: NIGHT,
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: u(m.fl),
              letterSpacing: '0.14em',
              color: r.tono === 'neutro' ? MUTED : colorTono(r.tono),
            }}
          >
            {r.texto}
          </div>
        </div>
      ))}
    </>
  );
}

/* ----------------------------- Página ----------------------------- */

function plano(f: CapsulaFigura, m: Medidas): Plano {
  return f.tipo === 'decision' ? planoDecision(f, m) : planoCaminos(f, m);
}

function medidasPagina(f: CapsulaFigura, formato: FiguraFormato) {
  const m = MEDIDAS[formato];
  const p = plano(f, m);
  const interior = m.W - m.P * 2;
  const cabecera = m.P + m.fe * 1.4 + 20 + lineas(f.titulo, interior, m.ft, 0.46) * m.ft * 1.1 + 48;
  const remate = f.remate ? lineas(f.remate, interior - 160, m.fr, 0.5) * m.fr * 1.35 : m.fr;
  const pie = 48 + remate + m.P;
  return { m, p, cabecera: r4(cabecera), alto: r4(cabecera + p.alto + pie) };
}

/** Tamaño en píxeles del PNG de una figura (para width y height del <img>). */
export function figuraSize(f: CapsulaFigura, formato: FiguraFormato) {
  const { m, alto } = medidasPagina(f, formato);
  return { width: u(m.W), height: u(alto) };
}

export async function renderCapsulaFigura(capsula: Capsula, f: CapsulaFigura, formato: FiguraFormato) {
  const [fonts, logo] = await Promise.all([loadFonts(), loadLogo()]);
  const numero = capsulaFiguras(capsula).findIndex((x) => x.id === f.id) + 1;
  const { m, p, cabecera, alto } = medidasPagina(f, formato);
  const W = m.W;

  return new ImageResponse(
    (
      <div style={{ width: u(W), height: u(alto), display: 'flex', position: 'relative', background: NIGHT, fontFamily: SANS }}>
        <svg width={u(W)} height={u(alto)} viewBox={`0 0 ${W} ${alto}`} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <pattern id="puntos" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.06)" />
            </pattern>
            <radialGradient id="luz" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor={AQUA} stopOpacity="0.16" />
              <stop offset="1" stopColor={AQUA} stopOpacity="0" />
            </radialGradient>
            <filter id="glow" x="-60%" y="-120%" width="220%" height="340%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </defs>
          <rect x="0" y="0" width={W} height={alto} fill={NIGHT} />
          <circle cx={W * 0.92} cy={40} r={W * 0.45} fill="url(#luz)" />
          <rect x="0" y="0" width={W} height={alto} fill="url(#puntos)" />
          {formas(p, cabecera)}
        </svg>

        {/* Cabecera */}
        <div style={{ position: 'absolute', left: u(m.P), right: u(m.P), top: u(m.P), display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', fontFamily: MONO, fontWeight: 700, fontSize: u(m.fe), letterSpacing: '0.26em', color: AQUA }}>
              {`${String(numero).padStart(2, '0')} · ${f.etiqueta.toUpperCase()}`}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo acepta <img> */}
            <img src={logo} width={u(m.fe * 4.6)} height={u(m.fe * 1.36)} alt="" style={{ opacity: 0.8 }} />
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: u(16),
              fontWeight: 300,
              fontSize: u(m.ft),
              lineHeight: 1.1,
              letterSpacing: '-0.04em',
              color: INK,
            }}
          >
            {f.titulo}
          </div>
        </div>

        <Textos m={m} plano={p} dy={cabecera} />

        {/* Pie */}
        <div
          style={{
            position: 'absolute',
            left: u(m.P),
            right: u(m.P),
            bottom: u(m.P),
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            paddingTop: u(16),
            borderTop: `${u(1)}px solid ${RULE}`,
          }}
        >
          <div style={{ display: 'flex', maxWidth: u(m.W - m.P * 2 - 170), fontWeight: 300, fontSize: u(m.fr), lineHeight: 1.35, color: MUTED }}>
            {f.remate ?? ''}
          </div>
          <div style={{ display: 'flex', fontFamily: MONO, fontSize: u(m.fl), letterSpacing: '0.12em', color: SOFT }}>abralatam.com</div>
        </div>
      </div>
    ),
    { width: u(W), height: u(alto), fonts }
  );
}
