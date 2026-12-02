'use client';

/**
 * Hero graphic: the A:BRA Loop across the full width of the hero.
 * Criterion nodes sit inside the loop and feed four phases in a closed cycle.
 * A signal travels the loop and rests on each phase, so the sequence reads as a decision
 * being written, built, launched and learned from. Decorative (aria-hidden): the copy carries the meaning.
 */

import { useReducedMotion } from 'framer-motion';

type Phase = { name: string; title: string };

const W = 1800;
const H = 720;
const CX = 1340;
const CY = 360;
const RX = 420;
const RY = 290;

const CYCLE = 18; // seconds per full turn
const DWELL = 1.5; // seconds the signal rests on each phase
const TRAVEL = CYCLE - 4 * DWELL; // seconds spent moving between phases
const SAMPLES = 360; // divisible by 4 so every phase lands on a sample

const START = Math.PI; // Insight sits on the left; the loop runs clockwise on screen.

const point = (theta: number) => ({ x: CX + RX * Math.cos(theta), y: CY + RY * Math.sin(theta) });
const round1 = (n: number) => Math.round(n * 10) / 10;
const fmt = (p: { x: number; y: number }) => `${round1(p.x)} ${round1(p.y)}`;

// Sample the loop once and measure its arc length, so phases are spaced and timed by distance.
const pts = Array.from({ length: SAMPLES + 1 }, (_, i) => point(START + (i / SAMPLES) * 2 * Math.PI));
const cum: number[] = [0];
for (let i = 1; i < pts.length; i++) {
  cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
}
const LENGTH = cum[cum.length - 1];

/** Arc-length fraction (0..1) of phase k, where k = 0..3 is a quarter turn from Insight. */
const fractionOf = (k: number) => cum[(k * SAMPLES) / 4] / LENGTH;
const F = [0, fractionOf(1), fractionOf(2), fractionOf(3)];
const LEG = [F[1] - F[0], F[2] - F[1], F[3] - F[2], 1 - F[3]];

// Timeline in seconds: dwell on node 0, leg 0, dwell on node 1, leg 1, ..., leg 3 back to the start.
const DEPART: number[] = [DWELL];
const ARRIVE: number[] = [0];
for (let k = 1; k < 4; k++) {
  ARRIVE[k] = DEPART[k - 1] + LEG[k - 1] * TRAVEL;
  DEPART[k] = ARRIVE[k] + DWELL;
}

const LOOP_D = `M${fmt(pts[0])} ${pts.slice(1).map((p) => `L${fmt(p)}`).join(' ')} Z`;
const pct = (s: number) => Math.min(Math.max(s / CYCLE, 0), 1).toFixed(4);

// Signal path: arc-length fraction at each phase, held twice on every phase (the rest).
const DOT_KEY_POINTS = [0, 0, F[1], F[1], F[2], F[2], F[3], F[3], 1].map((v) => v.toFixed(4)).join(';');
const DOT_KEY_TIMES = [0, DEPART[0], ARRIVE[1], DEPART[1], ARRIVE[2], DEPART[2], ARRIVE[3], DEPART[3], CYCLE]
  .map((s) => pct(s))
  .join(';');

/** Halo around a phase node: visible while the signal rests there. */
const haloAnimation = (k: number) => {
  if (k === 0) {
    return {
      keyTimes: [0, pct(DEPART[0]), pct(DEPART[0] + 0.6), pct(CYCLE - 0.4), 1].join(';'),
      values: '1;1;0;0;1',
    };
  }
  return {
    keyTimes: [
      0,
      pct(ARRIVE[k] - 0.4),
      pct(ARRIVE[k]),
      pct(DEPART[k]),
      pct(Math.min(DEPART[k] + 0.6, CYCLE - 0.01)),
      1,
    ].join(';'),
    values: '0;0;1;1;0;0',
  };
};

// Criterion nodes sit inside the loop, on an inner band, and twinkle out of phase.
const RULES = Array.from({ length: 14 }, (_, i) => {
  const theta = (i / 14) * 2 * Math.PI + 0.3;
  const r = 0.5 + 0.12 * Math.sin(i * 2.1);
  return { x: CX + RX * r * Math.cos(theta), y: CY + RY * r * Math.sin(theta), delay: (i * 0.37) % 4 };
});

export default function HeroLoop({ phases }: { phases: Phase[] }) {
  const reduce = useReducedMotion();
  const nodes = F.map((f, k) => ({ ...point(START + f * 2 * Math.PI), k }));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full overflow-visible"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="hero-loop-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#00C6BA" stopOpacity="0.18" />
          <stop offset="1" stopColor="#00C6BA" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx={CX} cy={CY} rx={RX * 1.6} ry={RY * 1.6} fill="url(#hero-loop-glow)" />

      {/* Orbit rings add depth without competing with the loop. */}
      <ellipse cx={CX} cy={CY} rx={RX * 1.15} ry={RY * 1.15} stroke="rgba(0,198,186,0.07)" strokeDasharray="2 10" />
      <ellipse cx={CX} cy={CY} rx={RX * 0.55} ry={RY * 0.55} stroke="rgba(0,198,186,0.07)" strokeDasharray="2 10" />

      {/* The loop. */}
      <path d={LOOP_D} stroke="rgba(0,198,186,0.28)" strokeWidth={1.5} />

      {/* Criterion nodes: small, twinkling inside the loop. */}
      {RULES.map((r, i) => (
        <circle key={i} cx={round1(r.x)} cy={round1(r.y)} r={2.5} fill="#00C6BA" opacity={reduce ? 0.5 : 0.3}>
          {!reduce ? (
            <animate attributeName="opacity" values="0.1;0.7;0.1" dur="4s" begin={`${-r.delay}s`} repeatCount="indefinite" />
          ) : null}
        </circle>
      ))}

      {/* Phase nodes, each with a halo that lights while the signal rests on it. */}
      {nodes.map((n) => {
        const cx = round1(n.x);
        const cy = round1(n.y);
        const halo = haloAnimation(n.k);
        return (
          <g key={n.k}>
            <circle cx={cx} cy={cy} r={20} fill="rgba(0,198,186,0.22)" opacity={reduce ? 0.6 : 0}>
              {!reduce ? (
                <animate attributeName="opacity" values={halo.values} keyTimes={halo.keyTimes} dur={`${CYCLE}s`} repeatCount="indefinite" />
              ) : null}
            </circle>
            <circle cx={cx} cy={cy} r={6} fill="#04213B" stroke="#00C6BA" strokeWidth={1.75} />
          </g>
        );
      })}

      {/* Phase labels: name, then title. Placement keeps them inside the viewBox. */}
      {nodes.map((n) => {
        const phase = phases[n.k];
        if (!phase) return null;
        const x = round1(n.x);
        const y = round1(n.y);
        const anchor = n.k === 2 ? 'end' : 'middle';
        const below = n.k === 0 || n.k === 3;
        const nameY = below ? y + 44 : y - 46;
        const titleY = below ? y + 66 : y - 24;
        return (
          <g key={`label-${n.k}`}>
            <text
              x={x}
              y={nameY}
              textAnchor={anchor}
              fill="rgba(255,255,255,0.8)"
              fontSize="13"
              letterSpacing="3"
              style={{ fontFamily: 'var(--abra-mono)', textTransform: 'uppercase' }}
            >
              {phase.name}
            </text>
            <text x={x} y={titleY} textAnchor={anchor} fill="rgba(255,255,255,0.55)" fontSize="16" fontWeight={300}>
              {phase.title}
            </text>
          </g>
        );
      })}

      {/* The signal: a bright head with a fading tail. Static on Insight when motion is reduced. */}
      {reduce ? (
        <circle cx={round1(nodes[0].x)} cy={round1(nodes[0].y)} r={6} fill="#2EE8DC" />
      ) : (
        [0, 1, 2].map((i) => (
          <circle
            key={i}
            r={6 - i * 1.5}
            fill="#2EE8DC"
            opacity={1 - i * 0.35}
            style={i === 0 ? { filter: 'drop-shadow(0 0 10px rgba(46,232,220,0.9))' } : undefined}
          >
            <animateMotion
              path={LOOP_D}
              keyPoints={DOT_KEY_POINTS}
              keyTimes={DOT_KEY_TIMES}
              calcMode="linear"
              dur={`${CYCLE}s`}
              begin={`${-i * 0.12}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))
      )}
    </svg>
  );
}
