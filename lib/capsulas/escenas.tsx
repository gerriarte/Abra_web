import type { ReactElement } from 'react';
import type { CapsulaCover, CoverNode } from '@/data/capsulas';

/**
 * Escenas de portada: una ilustración por tema, dibujada en el lado derecho
 * de la portada (x 620–1200, y 90–630) con el estilo psicodélico.
 *
 * Cada escena devuelve:
 * - `halo`: el contorno del objeto (path SVG). La portada lo repite agrandado
 *   y ondulado alrededor de `centro`, para que el fondo tenga la forma del tema.
 * - `art`: el objeto dibujado con líneas de luz, encima del halo.
 * - `tags`: dónde va cada etiqueta de texto de la cápsula.
 *
 * Para sumar una escena: agregá su variante a `CapsulaCover` en
 * data/capsulas.ts (con su texto alternativo en `capsulaCoverAlt`), escribí
 * aquí su función siguiendo el patrón de las demás y registrala en ESCENAS.
 * Dentro de <svg> usá solo elementos SVG (sin componentes ni fragmentos).
 */

export const NIGHT = '#020C17';
export const PROFUNDO = '#04213B';
export const AQUA = '#00C6BA';
export const AQUA_BRIGHT = '#2EE8DC';
export const AQUA_DEEP = '#008C84';
export const WARM = '#FFB547';
export const PALE = '#BFF7F3';

export type EscenaTag = { x: number; y: number; align: 'left' | 'right'; node: CoverNode; color: string };
export type Escena = {
  centro: { x: number; y: number };
  halo: string;
  art: ReactElement;
  tags: EscenaTag[];
};

type EscenaId = CapsulaCover['escena'];
type CoverDe<K extends EscenaId> = Extract<CapsulaCover, { escena: K }>;

/* ----------------------------- Ayudas ----------------------------- */

/** Trazo de luz: halo difuso, línea de color y núcleo blanco. */
function luz(key: string, d: string, color: string, width = 3, opts: { dash?: string; core?: boolean; fill?: string } = {}) {
  return (
    <g key={key}>
      <path d={d} stroke={color} strokeOpacity="0.55" strokeWidth={width * 5} fill="none" filter="url(#soft)" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={width} fill={opts.fill ?? 'none'} strokeDasharray={opts.dash} strokeLinecap="round" strokeLinejoin="round" />
      {opts.core !== false && !opts.dash && (
        <path d={d} stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth={Math.max(0.8, width / 3)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </g>
  );
}

/** Persona en silueta: cabeza y torso, apoyada en (x, pie). */
function persona(key: string, x: number, pie: number, alto: number, color: string, fill: string) {
  const s = alto / 190;
  const head = 24 * s;
  const top = pie - alto;
  const body = [
    `M${x - 44 * s} ${pie}`,
    `L${x - 44 * s} ${top + 96 * s}`,
    `Q${x - 44 * s} ${top + 62 * s} ${x - 12 * s} ${top + 58 * s}`,
    `L${x + 12 * s} ${top + 58 * s}`,
    `Q${x + 44 * s} ${top + 62 * s} ${x + 44 * s} ${top + 96 * s}`,
    `L${x + 44 * s} ${pie}`,
    'Z',
  ].join(' ');
  return (
    <g key={key}>
      <circle cx={x} cy={top + head} r={head} fill={fill} stroke={color} strokeWidth="2.5" />
      <path d={body} fill={fill} stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  );
}

const pt = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/* ----------------------------- Prisma ----------------------------- */
/* Un mismo caso entra como un solo haz y sale partido en dos decisiones. */

function prisma(c: CoverDe<'prisma'>): Escena {
  const top = { x: 905, y: 150 };
  const bl = { x: 790, y: 430 };
  const br = { x: 1020, y: 430 };
  const tri = `M${pt(top.x, top.y)} L${pt(br.x, br.y)} L${pt(bl.x, bl.y)} Z`;
  const on = (a: typeof top, b: typeof top, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const entrada = on(top, bl, 0.62);
  const salA = on(top, br, 0.42);
  const salB = on(top, br, 0.68);

  const art = (
    <g>
      <defs>
        <linearGradient id="prismaFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={AQUA_BRIGHT} stopOpacity="0.28" />
          <stop offset="0.6" stopColor={PROFUNDO} stopOpacity="0.5" />
          <stop offset="1" stopColor={WARM} stopOpacity="0.25" />
        </linearGradient>
      </defs>
      {/* Haz de entrada, blanco */}
      {luz('in', `M640 ${entrada.y + 52} L${pt(entrada.x, entrada.y)}`, '#FFFFFF', 4)}
      {/* Dentro del prisma, el haz se abre */}
      <path d={`M${pt(entrada.x, entrada.y)} L${pt(salA.x, salA.y)} L${pt(salB.x, salB.y)} Z`} fill="#FFFFFF" opacity="0.35" filter="url(#soft)" />
      <path d={tri} fill="url(#prismaFill)" />
      {luz('tri', tri, AQUA_BRIGHT, 3)}
      {/* Dos haces de salida que se separan */}
      <path d={`M${pt(salA.x, salA.y)} L1200 70 L1200 175 Z`} fill={AQUA_BRIGHT} opacity="0.22" />
      <path d={`M${pt(salB.x, salB.y)} L1200 430 L1200 560 Z`} fill={WARM} opacity="0.22" />
      {luz('a', `M${pt(salA.x, salA.y)} L1200 122`, AQUA_BRIGHT, 4)}
      {luz('b', `M${pt(salB.x, salB.y)} L1200 495`, WARM, 4)}
    </g>
  );

  return {
    centro: { x: 905, y: 330 },
    halo: tri,
    art,
    tags: [
      { x: 636, y: 432, align: 'left', node: c.entra, color: PALE },
      { x: 1176, y: 176, align: 'right', node: c.a, color: AQUA_BRIGHT },
      { x: 1176, y: 532, align: 'right', node: c.b, color: WARM },
    ],
  };
}

/* ----------------------------- Puerta ----------------------------- */
/* Alguien nuevo entra por una puerta abierta; del otro lado alguien espera. */

function puerta(c: CoverDe<'puerta'>): Escena {
  const x0 = 820;
  const x1 = 970;
  const y0 = 140;
  const y1 = 520;
  const marco = `M${x0} ${y1} L${x0} ${y0} L${x1} ${y0} L${x1} ${y1}`;
  const hoja = `M${x0} ${y0} L${x0 - 90} ${y0 - 34} L${x0 - 90} ${y1 + 44} L${x0} ${y1} Z`;
  const piso = `M${x0} ${y1} L${x1} ${y1} L1190 630 L700 630 Z`;
  const burbuja = 'M1046 196 L1158 196 Q1170 196 1170 208 L1170 256 Q1170 268 1158 268 L1084 268 L1064 290 L1066 268 L1046 268 Q1034 268 1034 256 L1034 208 Q1034 196 1046 196 Z';

  const art = (
    <g>
      <defs>
        <linearGradient id="puertaLuz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={PALE} stopOpacity="0.95" />
          <stop offset="0.55" stopColor={AQUA_BRIGHT} stopOpacity="0.85" />
          <stop offset="1" stopColor={WARM} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="puertaPiso" x1="0" y1={y1} x2="0" y2="630" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={WARM} stopOpacity="0.55" />
          <stop offset="1" stopColor={WARM} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Luz que sale por la puerta y cae al piso */}
      <path d={piso} fill="url(#puertaPiso)" />
      <rect x={x0 - 20} y={y0 - 20} width={x1 - x0 + 40} height={y1 - y0 + 40} fill={AQUA_BRIGHT} opacity="0.35" filter="url(#soft)" />
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="url(#puertaLuz)" />
      {/* Hoja abierta hacia afuera */}
      <path d={hoja} fill={NIGHT} fillOpacity="0.92" />
      {luz('hoja', hoja, AQUA, 2.5)}
      <circle cx={x0 - 72} cy={(y0 + y1) / 2 + 10} r="5" fill={WARM} />
      {luz('marco', marco, AQUA_BRIGHT, 4)}
      {/* La persona nueva, a contraluz en el umbral */}
      {persona('nueva', (x0 + x1) / 2, y1 - 2, 196, NIGHT, NIGHT)}
      {/* Del otro lado, alguien espera una respuesta */}
      <path d={burbuja} fill={NIGHT} fillOpacity="0.85" />
      {luz('burbuja', burbuja, WARM, 2.5)}
      {[1072, 1102, 1132].map((cx, i) => (
        <circle key={cx} cx={cx} cy="232" r="6" fill={WARM} opacity={1 - i * 0.28} />
      ))}
    </g>
  );

  return {
    centro: { x: (x0 + x1) / 2, y: (y0 + y1) / 2 },
    halo: `M${x0} ${y1} L${x0} ${y0} L${x1} ${y0} L${x1} ${y1} Z`,
    art,
    tags: [
      { x: 1176, y: 100, align: 'right', node: c.falta, color: AQUA_BRIGHT },
      { x: 1176, y: 306, align: 'right', node: c.espera, color: WARM },
      { x: 992, y: 448, align: 'left', node: c.entra, color: PALE },
    ],
  };
}

/* ----------------------------- Embudo ----------------------------- */
/* Entra mucho, sale poco: algo se escapa por una grieta a mitad de camino. */

function embudo(c: CoverDe<'embudo'>): Escena {
  const cx = 910;
  const boca = 'M740 170 Q910 240 1080 170';
  const cuerpo = 'M740 170 Q760 300 885 410 L885 500 L935 500 L935 410 Q1060 300 1080 170';
  const contorno = 'M740 170 Q910 110 1080 170 Q1060 300 935 410 L935 500 L885 500 L885 410 Q760 300 740 170 Z';
  const grieta = 'M1030 250 L1048 268 L1034 282 L1054 302';
  const gotasEntran = [
    [884, 118], [930, 100], [978, 114], [1024, 98], [1062, 124], [948, 144], [1034, 146],
  ];
  const gotasFuga = [
    [1072, 318, 7], [1098, 362, 6], [1118, 410, 5], [1134, 456, 4], [1146, 500, 3.5],
  ];

  const art = (
    <g>
      <defs>
        <linearGradient id="embudoFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={AQUA} stopOpacity="0.35" />
          <stop offset="1" stopColor={PROFUNDO} stopOpacity="0.4" />
        </linearGradient>
      </defs>
      <path d={contorno} fill="url(#embudoFill)" />
      {gotasEntran.map(([x, y], i) => (
        <circle key={`e${i}`} cx={x} cy={y} r="7" fill={AQUA_BRIGHT} />
      ))}
      {luz('boca', 'M740 170 Q910 110 1080 170', AQUA_BRIGHT, 3)}
      {luz('cuerpo', cuerpo, AQUA_BRIGHT, 3.5)}
      {luz('labio', boca, AQUA, 2)}
      {luz('grieta', grieta, WARM, 4.5)}
      {gotasFuga.map(([x, y, r], i) => (
        <g key={`f${i}`}>
          <circle cx={x} cy={y} r={r * 2.4} fill={WARM} opacity="0.35" filter="url(#soft)" />
          <circle cx={x} cy={y} r={r} fill={WARM} />
        </g>
      ))}
      {/* Lo poco que sale abajo */}
      <circle cx={cx} cy="540" r="6" fill={AQUA_BRIGHT} />
      <circle cx={cx} cy="572" r="4" fill={AQUA_BRIGHT} opacity="0.7" />
    </g>
  );

  return {
    centro: { x: cx, y: 300 },
    halo: contorno,
    art,
    tags: [
      { x: 726, y: 100, align: 'right', node: c.entra, color: AQUA_BRIGHT },
      { x: 1176, y: 532, align: 'right', node: c.fuga, color: WARM },
      { x: 868, y: 432, align: 'right', node: c.sale, color: PALE },
    ],
  };
}

/* ----------------------------- Reloj ----------------------------- */
/* Un reloj de arena: lo que llega pierde valor mientras espera. */

function reloj(c: CoverDe<'reloj'>): Escena {
  const cx = 910;
  const y0 = 140;
  const y1 = 540;
  const mid = (y0 + y1) / 2;
  const vidrio = `M820 ${y0 + 14} Q820 ${mid - 60} ${cx - 10} ${mid} Q820 ${mid + 60} 820 ${y1 - 14} L1000 ${y1 - 14} Q1000 ${mid + 60} ${cx + 10} ${mid} Q1000 ${mid - 60} 1000 ${y0 + 14} Z`;
  const arenaArriba = `M842 ${y0 + 92} L978 ${y0 + 92} Q960 ${mid - 46} ${cx + 4} ${mid - 4} L${cx - 4} ${mid - 4} Q860 ${mid - 46} 842 ${y0 + 92} Z`;
  const arenaAbajo = `M826 ${y1 - 16} Q${cx} ${y1 - 92} 994 ${y1 - 16} Z`;

  const art = (
    <g>
      <defs>
        <linearGradient id="relojFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={AQUA} stopOpacity="0.22" />
          <stop offset="1" stopColor={PROFUNDO} stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <path d={vidrio} fill="url(#relojFill)" />
      {/* Arena arriba, todavía con brillo */}
      <path d={arenaArriba} fill={WARM} />
      <path d={arenaArriba} fill={WARM} opacity="0.5" filter="url(#soft)" />
      {/* Hilo que cae */}
      <line x1={cx} y1={mid} x2={cx} y2={y1 - 70} stroke={WARM} strokeWidth="3" />
      {/* Arena abajo, apagada */}
      <path d={arenaAbajo} fill={AQUA_DEEP} opacity="0.75" />
      {luz('vidrio', vidrio, AQUA_BRIGHT, 3)}
      {luz('tapa', `M790 ${y0} L1030 ${y0}`, AQUA_BRIGHT, 6)}
      {luz('base', `M790 ${y1} L1030 ${y1}`, AQUA_BRIGHT, 6)}
      {luz('pi', `M800 ${y0} L800 ${y1}`, AQUA, 2.5)}
      {luz('pd', `M1020 ${y0} L1020 ${y1}`, AQUA, 2.5)}
    </g>
  );

  return {
    centro: { x: cx, y: mid },
    halo: vidrio,
    art,
    tags: [
      { x: 776, y: 150, align: 'right', node: c.llega, color: WARM },
      { x: 1042, y: mid - 30, align: 'left', node: c.espera, color: AQUA_BRIGHT },
      { x: 776, y: y1 - 80, align: 'right', node: c.pierde, color: PALE },
    ],
  };
}

/* ----------------------------- Balanza ----------------------------- */
/* Dos opciones en los platos: dónde poner la plata o el esfuerzo. */

function balanza(c: CoverDe<'balanza'>): Escena {
  const px = 930;
  const izq = { x: 790, y: 252 };
  const der = { x: 1080, y: 194 };
  const pivote = { x: px, y: (izq.y + der.y) / 2 + 2 };
  const plato = (x: number, y: number) => `M${x - 78} ${y} Q${x} ${y + 58} ${x + 78} ${y} Z`;
  const cuelga = 110;
  const pi = { x: izq.x, y: izq.y + cuelga };
  const pd = { x: der.x, y: der.y + cuelga };
  const contorno = `M${izq.x - 80} ${pi.y} L${izq.x} ${izq.y} L${der.x} ${der.y} L${der.x + 80} ${pd.y} L${px + 70} 540 L${px - 70} 540 Z`;

  const art = (
    <g>
      {/* Poste y base */}
      {luz('poste', `M${px} ${pivote.y} L${px} 520`, AQUA, 4)}
      {luz('base', `M${px - 80} 540 L${px + 80} 540 L${px + 50} 520 L${px - 50} 520 Z`, AQUA, 3)}
      {/* Brazo inclinado */}
      {luz('brazo', `M${izq.x} ${izq.y} L${der.x} ${der.y}`, AQUA_BRIGHT, 5)}
      <circle cx={pivote.x} cy={pivote.y} r="12" fill={NIGHT} stroke={PALE} strokeWidth="3" />
      {/* Cuerdas */}
      {[-60, 60].map((dx) => (
        <g key={`i${dx}`}>
          <line x1={izq.x} y1={izq.y} x2={pi.x + dx} y2={pi.y} stroke={AQUA_BRIGHT} strokeOpacity="0.7" strokeWidth="1.5" />
          <line x1={der.x} y1={der.y} x2={pd.x + dx} y2={pd.y} stroke={WARM} strokeOpacity="0.7" strokeWidth="1.5" />
        </g>
      ))}
      {/* Platos con su carga */}
      {[0, 1, 2].map((i) => (
        <circle key={`ci${i}`} cx={pi.x - 28 + i * 28} cy={pi.y - 16} r="15" fill={AQUA_BRIGHT} opacity={0.9 - i * 0.15} />
      ))}
      <circle cx={pi.x - 14} cy={pi.y - 40} r="15" fill={AQUA_BRIGHT} opacity="0.75" />
      <circle cx={pi.x + 14} cy={pi.y - 40} r="15" fill={AQUA_BRIGHT} opacity="0.6" />
      {[0, 1].map((i) => (
        <circle key={`cd${i}`} cx={pd.x - 14 + i * 28} cy={pd.y - 16} r="15" fill={WARM} opacity={0.9 - i * 0.2} />
      ))}
      {luz('pi', plato(pi.x, pi.y), AQUA_BRIGHT, 3, { fill: NIGHT })}
      {luz('pd', plato(pd.x, pd.y), WARM, 3, { fill: NIGHT })}
    </g>
  );

  return {
    centro: { x: px, y: 330 },
    halo: contorno,
    art,
    tags: [
      { x: 650, y: pi.y + 50, align: 'left', node: c.a, color: AQUA_BRIGHT },
      { x: 1176, y: pd.y + 50, align: 'right', node: c.b, color: WARM },
      { x: px + 24, y: 104, align: 'left', node: c.decide, color: PALE },
    ],
  };
}

/* ----------------------------- Iceberg ----------------------------- */
/* Lo que se ve arriba del agua es poco; lo que no queda a la vista es enorme. */

function iceberg(c: CoverDe<'iceberg'>): Escena {
  const agua = 280;
  const punta = `M842 ${agua} L880 ${agua - 66} L912 ${agua - 104} L944 ${agua - 58} L984 ${agua}`;
  const masa = `M842 ${agua} L760 ${agua + 92} L728 ${agua + 210} L800 ${agua + 330} L1010 ${agua + 350} L1120 ${agua + 240} L1100 ${agua + 110} L984 ${agua}`;
  const contorno = `${punta} L1100 ${agua + 110} L1120 ${agua + 240} L1010 ${agua + 350} L800 ${agua + 330} L728 ${agua + 210} L760 ${agua + 92} Z`;
  const ola = Array.from({ length: 17 }, (_, i) => {
    const x = 588 + i * 36;
    return `Q${x + 9} ${agua - 7} ${x + 18} ${agua} T${x + 36} ${agua}`;
  }).join(' ');

  const art = (
    <g>
      <defs>
        <linearGradient id="hondo" x1="0" y1={agua} x2="0" y2="630" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={AQUA_DEEP} stopOpacity="0.45" />
          <stop offset="1" stopColor={NIGHT} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <rect x="0" y={agua} width="1200" height={630 - agua} fill="url(#hondo)" />
      <path d={`${masa} Z`} fill={PROFUNDO} fillOpacity="0.8" />
      {luz('masa', masa, AQUA, 3, { dash: '10 9' })}
      <path d={`${punta} Z`} fill={PALE} fillOpacity="0.9" />
      {luz('punta', `${punta} Z`, '#FFFFFF', 3)}
      {luz('agua', `M588 ${agua} ${ola}`, AQUA_BRIGHT, 2.5)}
    </g>
  );

  return {
    centro: { x: 920, y: 380 },
    halo: contorno,
    art,
    tags: [
      { x: 1006, y: agua - 120, align: 'left', node: c.seVe, color: PALE },
      { x: 1176, y: 500, align: 'right', node: c.noSeVe, color: AQUA_BRIGHT },
    ],
  };
}

/* ----------------------------- Camino ----------------------------- */
/* Un camino que deja atrás una etapa y llega a un sol que sale en el horizonte. */

function camino(c: CoverDe<'camino'>): Escena {
  const fx = 930;
  const hz = 262;
  const r = 96;
  const borde = `M690 630 L${fx - 12} ${hz} M${fx + 12} ${hz} L1170 630`;
  const ruta = `M690 630 L${fx - 12} ${hz} L${fx + 12} ${hz} L1170 630 Z`;
  const sol = `M${fx - r} ${hz} A${r} ${r} 0 0 1 ${fx + r} ${hz} Z`;
  const contorno = `M690 630 L${fx - 12} ${hz} L${fx - r} ${hz} A${r} ${r} 0 0 1 ${fx + r} ${hz} L${fx + 12} ${hz} L1170 630 Z`;
  // Rayas del centro: más largas y separadas cuanto más cerca.
  const rayas = [0.12, 0.24, 0.39, 0.57, 0.8].map((t) => {
    const y0 = hz + (630 - hz) * t;
    const y1 = hz + (630 - hz) * Math.min(1, t + 0.04 + t * 0.12);
    return `M${fx} ${y0.toFixed(1)} L${fx} ${y1.toFixed(1)}`;
  });
  const rayos = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (0.1 + (0.8 * i) / 8);
    const x0 = fx - Math.cos(a) * (r + 18);
    const y0 = hz - Math.sin(a) * (r + 18);
    const x1 = fx - Math.cos(a) * (r + 58);
    const y1 = hz - Math.sin(a) * (r + 58);
    return `M${pt(x0, y0)} L${pt(x1, y1)}`;
  });
  // Mojón al costado del camino, a mitad de recorrido.
  const mx = 1072;
  const my = 470;

  const art = (
    <g>
      <defs>
        <linearGradient id="caminoSol" x1="0" y1={hz - r} x2="0" y2={hz} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={PALE} stopOpacity="1" />
          <stop offset="0.5" stopColor={WARM} stopOpacity="0.95" />
          <stop offset="1" stopColor={WARM} stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="caminoRuta" x1="0" y1={hz} x2="0" y2="630" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={WARM} stopOpacity="0.45" />
          <stop offset="0.4" stopColor={AQUA} stopOpacity="0.25" />
          <stop offset="1" stopColor={PROFUNDO} stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {/* Sol que sale en el horizonte */}
      <circle cx={fx} cy={hz} r={r + 30} fill={WARM} opacity="0.35" filter="url(#soft)" />
      <path d={sol} fill="url(#caminoSol)" />
      {rayos.map((d, i) => luz(`rayo${i}`, d, WARM, 3))}
      {/* Línea del horizonte */}
      {luz('horizonte', `M620 ${hz} L1200 ${hz}`, AQUA_BRIGHT, 2.5)}
      {/* El camino */}
      <path d={ruta} fill="url(#caminoRuta)" />
      {luz('bordes', borde, AQUA_BRIGHT, 3.5)}
      {rayas.map((d, i) => luz(`raya${i}`, d, PALE, 2 + i * 0.8))}
      {/* Mojón */}
      <path d={`M${mx - 16} ${my + 70} L${mx - 16} ${my + 10} Q${mx} ${my - 8} ${mx + 16} ${my + 10} L${mx + 16} ${my + 70} Z`} fill={NIGHT} fillOpacity="0.9" />
      {luz('mojon', `M${mx - 16} ${my + 70} L${mx - 16} ${my + 10} Q${mx} ${my - 8} ${mx + 16} ${my + 10} L${mx + 16} ${my + 70} Z`, AQUA_BRIGHT, 2.5)}
      <circle cx={mx} cy={my + 24} r="5" fill={WARM} />
    </g>
  );

  return {
    centro: { x: fx, y: 380 },
    halo: contorno,
    art,
    tags: [
      { x: 1176, y: 104, align: 'right', node: c.horizonte, color: WARM },
      { x: 1176, y: my + 92, align: 'right', node: c.mojon, color: AQUA_BRIGHT },
      { x: 640, y: 548, align: 'left', node: c.atras, color: PALE },
    ],
  };
}

/* ----------------------------- Registro ----------------------------- */

const ESCENAS: { [K in EscenaId]: (c: CoverDe<K>) => Escena } = {
  prisma,
  puerta,
  embudo,
  reloj,
  balanza,
  iceberg,
  camino,
};

export function escena(cover: CapsulaCover): Escena {
  return (ESCENAS[cover.escena] as (c: CapsulaCover) => Escena)(cover);
}
