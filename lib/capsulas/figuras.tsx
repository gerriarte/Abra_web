import type { ReactNode } from 'react';
import { ImageResponse } from 'next/og';
import type { Capsula, CapsulaFigura, FiguraCamino, FiguraFormato } from '@/data/capsulas';
import { capsulaFiguras } from '@/data/capsulas';
import { loadFonts, loadLogo } from './cover';
import { AQUA, AQUA_BRIGHT, NIGHT, WARM } from './escenas';

/**
 * Figuras de las cápsulas: diagramas de procesos, flujos y caminos esperados
 * que van en el medio del texto. Mismo estilo que las portadas (noche, aqua y
 * cálido, Inter y JetBrains Mono).
 *
 * Dos formatos por figura:
 * - ancho: 1000 de ancho, para pantallas desde 768 px.
 * - alto: 640 de ancho y texto más grande, para el celular.
 * Se dibujan al doble de tamaño (K) para que se vean nítidas en pantallas densas.
 *
 * Las alturas se calculan a partir del largo de cada texto (`lineas`), así que
 * conviene mirar la imagen después de cambiar textos. Para sumar un tipo:
 * su variante en `CapsulaFigura` (data/capsulas.ts), su texto alternativo en
 * `capsulaFiguraAlt` y aquí su medida y su dibujo para los dos formatos.
 */

const K = 2;
const u = (n: number) => n * K;

const INK = '#FFFFFF';
const SOFT = 'rgba(255,255,255,0.62)';
const RULE = 'rgba(255,255,255,0.16)';
const CAJA = 'rgba(4,33,59,0.88)';
const MONO = 'JetBrains Mono';
const SANS = 'Inter';

type Medidas = {
  W: number;
  P: number;
  /** Tamaños de letra: título, texto de caja, etiqueta en mayúsculas. */
  titulo: number;
  texto: number;
  eyebrow: number;
  flecha: number;
};

const MEDIDAS: Record<FiguraFormato, Medidas> = {
  ancho: { W: 1000, P: 48, titulo: 30, texto: 21, eyebrow: 12, flecha: 46 },
  alto: { W: 640, P: 40, titulo: 36, texto: 28, eyebrow: 17, flecha: 56 },
};

const PAD_CAJA = { x: 18, y: 14 };
const CABECERA_EXTRA = 64; // etiqueta "FIGURA n", espacios y línea
const PIE = 56;

/** Líneas que ocupa un texto en un ancho dado (aproximado para Inter). */
function lineas(texto: string, ancho: number, fs: number, factor = 0.53) {
  return Math.max(1, Math.ceil((texto.length * fs * factor) / ancho));
}

function altoCaja(m: Medidas, ancho: number, texto: string, eyebrow?: string) {
  const interior = ancho - PAD_CAJA.x * 2 - 4;
  const ojo = eyebrow ? lineas(eyebrow, interior, m.eyebrow, 0.75) * m.eyebrow * 1.35 + 6 : 0;
  return PAD_CAJA.y * 2 + ojo + lineas(texto, interior, m.texto) * m.texto * 1.3 + 2;
}

function altoCabecera(m: Medidas, titulo: string) {
  return m.P + CABECERA_EXTRA + lineas(titulo, m.W - m.P * 2, m.titulo, 0.5) * m.titulo * 1.15 + 28;
}

/* ----------------------------- Piezas ----------------------------- */

function Caja({
  m,
  ancho,
  texto,
  eyebrow,
  color,
  fondo = CAJA,
  peso = 400,
}: {
  m: Medidas;
  ancho: number;
  texto: string;
  eyebrow?: string;
  color: string;
  fondo?: string;
  peso?: number;
}) {
  return (
    <div
      style={{
        width: u(ancho),
        display: 'flex',
        flexDirection: 'column',
        padding: `${u(PAD_CAJA.y)}px ${u(PAD_CAJA.x)}px`,
        background: fondo,
        border: `${u(1)}px solid ${RULE}`,
        borderLeft: `${u(3)}px solid ${color}`,
      }}
    >
      {eyebrow && (
        <div
          style={{
            display: 'flex',
            marginBottom: u(6),
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: u(m.eyebrow),
            lineHeight: 1.35,
            letterSpacing: '0.16em',
            color,
            textTransform: 'uppercase',
          }}
        >
          {eyebrow}
        </div>
      )}
      <div style={{ display: 'flex', fontFamily: SANS, fontWeight: peso, fontSize: u(m.texto), lineHeight: 1.3, color: INK }}>{texto}</div>
    </div>
  );
}

/** Flecha hacia abajo, con una etiqueta opcional a la derecha. */
function FlechaAbajo({ m, ancho, color, etiqueta }: { m: Medidas; ancho: number; color: string; etiqueta?: string }) {
  const h = m.flecha;
  return (
    <div style={{ width: u(ancho), height: u(h), display: 'flex', justifyContent: 'center', position: 'relative' }}>
      <svg width={u(20)} height={u(h)} viewBox={`0 0 20 ${h}`}>
        <line x1="10" y1="4" x2="10" y2={h - 12} stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        <polygon points={`3,${h - 14} 17,${h - 14} 10,${h - 3}`} fill={color} />
      </svg>
      {etiqueta && (
        <div
          style={{
            position: 'absolute',
            left: u(ancho / 2 + 18),
            top: u(h / 2 - m.eyebrow * 0.7),
            display: 'flex',
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: u(m.eyebrow),
            letterSpacing: '0.16em',
            color: SOFT,
            textTransform: 'uppercase',
          }}
        >
          {etiqueta}
        </div>
      )}
    </div>
  );
}

/** Flecha hacia la derecha, centrada en su alto. */
function FlechaDerecha({ ancho, color }: { ancho: number; color: string }) {
  return (
    <div style={{ width: u(ancho), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={u(ancho - 12)} height={u(20)} viewBox={`0 0 ${ancho - 12} 20`}>
        <line x1="4" y1="10" x2={ancho - 26} y2="10" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 6" />
        <polygon points={`${ancho - 28},3 ${ancho - 28},17 ${ancho - 15},10`} fill={color} />
      </svg>
    </div>
  );
}

/** Codo que baja y dobla a la derecha, para la salida en el formato alto. */
function Codo({ ancho, alto, color }: { ancho: number; alto: number; color: string }) {
  return (
    <svg width={u(ancho)} height={u(alto)} viewBox={`0 0 ${ancho} ${alto}`}>
      <path d={`M14 0 L14 ${alto / 2} L${ancho - 14} ${alto / 2}`} stroke={color} strokeWidth="2.5" fill="none" strokeDasharray="6 6" strokeLinecap="round" />
      <polygon points={`${ancho - 16},${alto / 2 - 7} ${ancho - 16},${alto / 2 + 7} ${ancho - 3},${alto / 2}`} fill={color} />
    </svg>
  );
}

function Marco({ m, alto, numero, titulo, logo, children }: { m: Medidas; alto: number; numero: number; titulo: string; logo: string; children: ReactNode }) {
  return (
    <div
      style={{
        width: u(m.W),
        height: u(alto),
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        padding: `${u(m.P)}px ${u(m.P)}px 0`,
        background: NIGHT,
        backgroundImage: `radial-gradient(circle at 92% 6%, rgba(0,198,186,0.22), rgba(2,12,23,0) 42%), radial-gradient(circle at 4% 96%, rgba(255,181,71,0.12), rgba(2,12,23,0) 38%)`,
        fontFamily: SANS,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: u(12), borderBottom: `${u(1)}px solid ${RULE}` }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ width: u(24), height: u(2), background: AQUA, marginRight: u(12) }} />
          <div style={{ display: 'flex', fontFamily: MONO, fontWeight: 700, fontSize: u(m.eyebrow), letterSpacing: '0.28em', color: AQUA }}>
            {`FIGURA ${numero}`}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo acepta <img> */}
        <img src={logo} width={u(m.eyebrow * 4.4)} height={u(m.eyebrow * 1.3)} alt="" />
      </div>
      <div
        style={{
          display: 'flex',
          marginTop: u(22),
          marginBottom: u(28),
          fontWeight: 300,
          fontSize: u(m.titulo),
          lineHeight: 1.15,
          letterSpacing: '-0.03em',
          color: INK,
        }}
      >
        {titulo}
      </div>
      {children}
      <div
        style={{
          position: 'absolute',
          left: u(m.P),
          right: u(m.P),
          bottom: u(18),
          display: 'flex',
          justifyContent: 'flex-end',
          fontFamily: MONO,
          fontSize: u(m.eyebrow - 1),
          letterSpacing: '0.12em',
          color: SOFT,
        }}
      >
        abralatam.com
      </div>
    </div>
  );
}

/* ----------------------------- Decisión ----------------------------- */

type Decision = Extract<CapsulaFigura, { tipo: 'decision' }>;

function decisionAncho(f: Decision) {
  const m = MEDIDAS.ancho;
  const interior = m.W - m.P * 2;
  const col = 440;
  const enlace = 70;
  const salida = interior - col - enlace;

  let alto = altoCabecera(m, f.titulo);
  alto += altoCaja(m, col, f.entrada, 'Entra') + m.flecha;
  for (const p of f.pasos) {
    alto += Math.max(altoCaja(m, col, p.pregunta, 'Pregunta'), altoCaja(m, salida, p.salida, p.cuando)) + m.flecha;
  }
  alto += altoCaja(m, col, f.final, 'Pasa las tres') + PIE;

  const dibujo = (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Caja m={m} ancho={col} texto={f.entrada} eyebrow="Entra" color={AQUA_BRIGHT} peso={500} />
      <FlechaAbajo m={m} ancho={col} color={AQUA} />
      {f.pasos.map((p, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Caja m={m} ancho={col} texto={p.pregunta} eyebrow={`Pregunta ${i + 1}`} color={AQUA} />
            <FlechaDerecha ancho={enlace} color={WARM} />
            <Caja m={m} ancho={salida} texto={p.salida} eyebrow={p.cuando} color={WARM} />
          </div>
          <FlechaAbajo m={m} ancho={col} color={AQUA} etiqueta={p.sigue} />
        </div>
      ))}
      <Caja m={m} ancho={col} texto={f.final} eyebrow={`Pasa las ${f.pasos.length === 3 ? 'tres' : 'preguntas'}`} color={AQUA_BRIGHT} fondo="rgba(0,198,186,0.16)" peso={500} />
    </div>
  );
  return { m, alto, dibujo };
}

function decisionAlto(f: Decision) {
  const m = MEDIDAS.alto;
  const interior = m.W - m.P * 2;
  const codo = 56;
  const salida = interior - codo;

  let alto = altoCabecera(m, f.titulo);
  alto += altoCaja(m, interior, f.entrada, 'Entra') + m.flecha;
  for (const p of f.pasos) {
    alto += altoCaja(m, interior, p.pregunta, 'Pregunta') + altoCaja(m, salida, p.salida, p.cuando) + 10 + m.flecha;
  }
  alto += altoCaja(m, interior, f.final, 'Pasa las tres') + PIE;

  const dibujo = (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Caja m={m} ancho={interior} texto={f.entrada} eyebrow="Entra" color={AQUA_BRIGHT} peso={500} />
      <FlechaAbajo m={m} ancho={interior} color={AQUA} />
      {f.pasos.map((p, i) => {
        const hSalida = altoCaja(m, salida, p.salida, p.cuando);
        return (
          <div key={i} style={{ display: 'flex', flexDirection: 'column' }}>
            <Caja m={m} ancho={interior} texto={p.pregunta} eyebrow={`Pregunta ${i + 1}`} color={AQUA} />
            <div style={{ display: 'flex', marginTop: u(10) }}>
              <Codo ancho={codo} alto={hSalida} color={WARM} />
              <Caja m={m} ancho={salida} texto={p.salida} eyebrow={p.cuando} color={WARM} />
            </div>
            <FlechaAbajo m={m} ancho={interior} color={AQUA} etiqueta={p.sigue} />
          </div>
        );
      })}
      <Caja m={m} ancho={interior} texto={f.final} eyebrow={`Pasa las ${f.pasos.length === 3 ? 'tres' : 'preguntas'}`} color={AQUA_BRIGHT} fondo="rgba(0,198,186,0.16)" peso={500} />
    </div>
  );
  return { m, alto, dibujo };
}

/* ----------------------------- Caminos ----------------------------- */

type Caminos = Extract<CapsulaFigura, { tipo: 'caminos' }>;

const colorCamino = (c: FiguraCamino) => (c.tono === 'mal' ? WARM : AQUA_BRIGHT);
const fondoResultado = (c: FiguraCamino) => (c.tono === 'mal' ? 'rgba(255,181,71,0.14)' : 'rgba(0,198,186,0.16)');

function altoColumna(m: Medidas, ancho: number, c: FiguraCamino) {
  let h = m.texto * 1.3 + m.eyebrow * 1.4 + 22; // cabecera de la columna
  c.pasos.forEach((p, i) => {
    h += altoCaja(m, ancho, p, `Paso ${i + 1}`) + m.flecha;
  });
  return h + altoCaja(m, ancho, c.resultado, 'Resultado');
}

function Columna({ m, ancho, c, letra }: { m: Medidas; ancho: number; c: FiguraCamino; letra: string }) {
  const color = colorCamino(c);
  return (
    <div style={{ width: u(ancho), display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', flexDirection: 'column', marginBottom: u(14) }}>
        <div style={{ display: 'flex', fontFamily: MONO, fontWeight: 700, fontSize: u(m.eyebrow), letterSpacing: '0.2em', color }}>{`CAMINO ${letra}`}</div>
        <div style={{ display: 'flex', marginTop: u(4), fontWeight: 500, fontSize: u(m.texto), lineHeight: 1.3, color: INK }}>{c.titulo}</div>
      </div>
      {c.pasos.map((p, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column' }}>
          <Caja m={m} ancho={ancho} texto={p} eyebrow={`Paso ${i + 1}`} color={color} />
          <FlechaAbajo m={m} ancho={ancho} color={color} />
        </div>
      ))}
      <Caja m={m} ancho={ancho} texto={c.resultado} eyebrow="Resultado" color={color} fondo={fondoResultado(c)} peso={500} />
    </div>
  );
}

function caminosAncho(f: Caminos) {
  const m = MEDIDAS.ancho;
  const interior = m.W - m.P * 2;
  const gap = 56;
  const col = (interior - gap) / 2;
  const inicio = 520;
  const bifurca = 64;
  const [a, b] = f.caminos;

  const alto =
    altoCabecera(m, f.titulo) + altoCaja(m, inicio, f.inicio, 'Parte de') + bifurca + Math.max(altoColumna(m, col, a), altoColumna(m, col, b)) + PIE;

  const xa = col / 2;
  const xb = col + gap + col / 2;
  const xc = interior / 2;
  const dibujo = (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Caja m={m} ancho={inicio} texto={f.inicio} eyebrow="Parte de" color={INK} peso={500} />
      </div>
      <svg width={u(interior)} height={u(bifurca)} viewBox={`0 0 ${interior} ${bifurca}`}>
        <path d={`M${xc} 2 L${xc} 22 L${xa} 22 L${xa} ${bifurca - 12}`} stroke={colorCamino(a)} strokeWidth="2.5" fill="none" strokeLinejoin="round" />
        <path d={`M${xc} 2 L${xc} 22 L${xb} 22 L${xb} ${bifurca - 12}`} stroke={colorCamino(b)} strokeWidth="2.5" fill="none" strokeLinejoin="round" />
        <polygon points={`${xa - 7},${bifurca - 14} ${xa + 7},${bifurca - 14} ${xa},${bifurca - 3}`} fill={colorCamino(a)} />
        <polygon points={`${xb - 7},${bifurca - 14} ${xb + 7},${bifurca - 14} ${xb},${bifurca - 3}`} fill={colorCamino(b)} />
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: u(8) }}>
        <Columna m={m} ancho={col} c={a} letra="A" />
        <Columna m={m} ancho={col} c={b} letra="B" />
      </div>
    </div>
  );
  return { m, alto, dibujo };
}

function caminosAlto(f: Caminos) {
  const m = MEDIDAS.alto;
  const interior = m.W - m.P * 2;
  const separa = 44;
  const [a, b] = f.caminos;

  const alto =
    altoCabecera(m, f.titulo) + altoCaja(m, interior, f.inicio, 'Parte de') + m.flecha + altoColumna(m, interior, a) + separa + altoColumna(m, interior, b) + PIE + 8;

  const dibujo = (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Caja m={m} ancho={interior} texto={f.inicio} eyebrow="Parte de" color={INK} peso={500} />
      <FlechaAbajo m={m} ancho={interior} color={SOFT} etiqueta="Dos caminos" />
      <Columna m={m} ancho={interior} c={a} letra="A" />
      <div style={{ height: u(separa), display: 'flex', alignItems: 'center' }}>
        <div style={{ flex: 1, height: u(1), background: RULE }} />
      </div>
      <Columna m={m} ancho={interior} c={b} letra="B" />
    </div>
  );
  return { m, alto, dibujo };
}

/* ----------------------------- Salida ----------------------------- */

function plano(f: CapsulaFigura, formato: FiguraFormato) {
  switch (f.tipo) {
    case 'decision':
      return formato === 'ancho' ? decisionAncho(f) : decisionAlto(f);
    case 'caminos':
      return formato === 'ancho' ? caminosAncho(f) : caminosAlto(f);
  }
}

/** Tamaño en píxeles del PNG de una figura (para width y height del <img>). */
export function figuraSize(f: CapsulaFigura, formato: FiguraFormato) {
  const { m, alto } = plano(f, formato);
  return { width: u(m.W), height: u(Math.ceil(alto)) };
}

export async function renderCapsulaFigura(capsula: Capsula, f: CapsulaFigura, formato: FiguraFormato) {
  const [fonts, logo] = await Promise.all([loadFonts(), loadLogo()]);
  const numero = capsulaFiguras(capsula).findIndex((x) => x.id === f.id) + 1;
  const { m, alto, dibujo } = plano(f, formato);
  const size = figuraSize(f, formato);

  return new ImageResponse(
    (
      <Marco m={m} alto={Math.ceil(alto)} numero={numero} titulo={f.titulo} logo={logo}>
        {dibujo}
      </Marco>
    ),
    { ...size, fonts }
  );
}

