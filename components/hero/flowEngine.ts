/**
 * Hero flow: scattered decisions (chaos) pass a filter and leave aligned in lanes.
 * Pure logic + canvas 2D drawing. No React, no DOM access beyond the context passed in.
 *
 * Coordinates: "along" runs the direction of travel (x on desktop, y on mobile); "across" is the other axis.
 */

type Plane = 0 | 1 | 2; // 0 back, 1 middle, 2 front

const PLANES = [
  { share: 0.4, width: 0.6, alpha: 0.15, chaosSpeed: 0.7 },
  { share: 0.4, width: 1.0, alpha: 0.3, chaosSpeed: 1 },
  { share: 0.2, width: 1.4, alpha: 0.55, chaosSpeed: 1.15 },
] as const;

const CHAOS_RGB = '77,98,118';
const CHAOS_DOT_RGB = '160,185,205';
const AQUA_RGB = '0,198,186';
const CROSS_SECONDS = 9; // time to cross the whole canvas at base speed
const INTRO_SECONDS = 1.2; // lines draw in before the dots start
const MARK_FADE = 0.6;

type Dot = { along: number; prev: number };
type Line = { yIn: number; freq: number; phase: number; speed: number; plane: Plane; lane: number; dots: Dot[] };

/** Small seeded PRNG so the layout is the same on every load. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smoothstep = (k: number) => k * k * (3 - 2 * k);
const easeOutCubic = (k: number) => 1 - Math.pow(1 - k, 3);

export class FlowEngine {
  private lines: Line[] = [];
  private lanes = 0;
  private density = 1;
  private W = 1;
  private H = 1;
  private vertical = false;
  private L = 1; // length along the direction of travel
  private A = 1; // length across
  private gx = 1; // filter position (along)
  private x0 = 0; // where convergence starts (along)
  private markTime = new Float64Array(0);
  private now = 0;
  private rng = mulberry32(20260);

  resize(W: number, H: number, vertical: boolean) {
    this.W = W;
    this.H = H;
    this.vertical = vertical;
    this.L = vertical ? H : W;
    this.A = vertical ? W : H;
    this.gx = (vertical ? 0.68 : 0.6) * this.L;
    this.x0 = this.gx * (0.32 / 0.6);
    this.build();
  }

  setDensity(factor: number) {
    this.density = factor;
    this.build();
  }

  get lineCount() {
    return this.lanes;
  }

  private targetCount() {
    const base = this.vertical ? clamp(this.W / 9, 36, 60) : clamp(this.W / 12, 60, 150);
    return Math.max(12, Math.round(base * this.density));
  }

  private build() {
    const n = this.targetCount();
    this.lanes = n;
    this.rng = mulberry32(20260);
    const lines: Line[] = [];
    for (let i = 0; i < n; i++) {
      const r = this.rng();
      const plane: Plane = r < PLANES[0].share ? 0 : r < PLANES[0].share + PLANES[1].share ? 1 : 2;
      const dotCount = this.rng() < 0.5 ? 2 : 3;
      const dots: Dot[] = Array.from({ length: dotCount }, () => {
        const along = this.rng() * this.L;
        return { along, prev: along };
      });
      lines.push({
        yIn: 0.05 + this.rng() * 0.9,
        freq: 0.7 + this.rng() * 0.6,
        phase: this.rng() * Math.PI * 2,
        speed: 0.6 + this.rng() * 0.8,
        plane,
        lane: 0,
        dots,
      });
    }
    // Lanes follow the order of entry, so the lines converge without crossing each other.
    lines.sort((a, b) => a.yIn - b.yIn);
    lines.forEach((line, lane) => (line.lane = lane));
    this.lines = lines;
    this.markTime = new Float64Array(n).fill(-1e9);
  }

  /** Lane position across the canvas, centred in the band (70% desktop, 80% mobile). */
  private yOut(lane: number) {
    const band = this.vertical ? 0.8 : 0.7;
    return this.A * 0.5 + (lane - (this.lanes - 1) / 2) * ((band * this.A) / this.lanes);
  }

  /** Across-position of a line at a given along-position and time. */
  private acrossOf(line: Line, along: number, t: number) {
    const yIn = line.yIn * this.A;
    const noise =
      (Math.sin(along * 0.018 * line.freq + t * 0.7 + line.phase) * 0.6 +
        Math.sin(along * 0.041 + t * 0.4 + 2 * line.phase) * 0.4) *
      this.A *
      0.08;
    if (along <= this.x0) return yIn + noise;
    if (along < this.gx) {
      const k = clamp((along - this.x0) / (this.gx - this.x0));
      const e = smoothstep(k);
      const yRaw = yIn + noise * (1 - e);
      return yRaw * (1 - e) + this.yOut(line.lane) * e;
    }
    return this.yOut(line.lane);
  }

  private toPx(along: number, across: number): [number, number] {
    return this.vertical ? [across, along] : [along, across];
  }

  /** Moves the dots. Before the filter each line keeps its own speed; after it, everyone moves at the same speed. */
  step(dt: number, t: number) {
    this.now = t;
    const base = this.L / CROSS_SECONDS;
    for (const line of this.lines) {
      for (const dot of line.dots) {
        const before = dot.along < this.gx;
        const factor = before ? line.speed * PLANES[line.plane].chaosSpeed : 1;
        dot.prev = dot.along;
        dot.along += dt * base * factor;
        if (dot.prev < this.gx && dot.along >= this.gx) this.markTime[line.lane] = this.now;
        if (dot.along > this.L + 10) {
          dot.along -= this.L + 20;
          dot.prev = dot.along;
        }
      }
    }
  }

  /** Draws one frame. `t` is the scene clock in seconds (drives the intro, the wave and the marks). */
  draw(ctx: CanvasRenderingContext2D, t: number) {
    this.now = t;
    ctx.clearRect(0, 0, this.W, this.H);
    const L = this.L;
    const gx = this.gx;
    const intro = easeOutCubic(clamp(t / INTRO_SECONDS));
    const drawTo = intro * L;

    // One gradient per plane for the chaos fade-in and the aqua fade-out, shared by all its lines.
    const grad = (from: number, to: number, c0: string, c1: string) => {
      const g = this.vertical ? ctx.createLinearGradient(0, from, 0, to) : ctx.createLinearGradient(from, 0, to, 0);
      g.addColorStop(0, c0);
      g.addColorStop(1, c1);
      return g;
    };
    const chaosGrad = PLANES.map((p) => grad(0, 0.2 * L, `rgba(${CHAOS_RGB},0)`, `rgba(${CHAOS_RGB},${p.alpha})`));
    const aquaGrad = PLANES.map((p) =>
      grad(gx, L, `rgba(${AQUA_RGB},${(0.5 * p.alpha) / 0.55})`, `rgba(${AQUA_RGB},${(0.18 * p.alpha) / 0.55})`),
    );

    const step = Math.max(3, L / 300);
    for (const plane of [0, 1, 2] as Plane[]) {
      const def = PLANES[plane];
      for (const line of this.lines) {
        if (line.plane !== plane) continue;
        ctx.lineWidth = def.width;
        ctx.strokeStyle = chaosGrad[plane];
        ctx.beginPath();
        for (let a = 0; a <= Math.min(gx, drawTo); a += step) {
          const [px, py] = this.toPx(a, this.acrossOf(line, a, t));
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        if (drawTo > gx) {
          ctx.strokeStyle = aquaGrad[plane];
          ctx.beginPath();
          for (let a = gx; a <= Math.min(L, drawTo); a += step) {
            const [px, py] = this.toPx(a, this.acrossOf(line, a, t));
            if (a === gx) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }
    }

    // Decisions: after the intro, each dot is drawn on its line.
    if (t >= INTRO_SECONDS) {
      ctx.fillStyle = `rgba(${CHAOS_DOT_RGB},0.55)`;
      for (const line of this.lines) {
        for (const dot of line.dots) {
          if (dot.along < 0 || dot.along >= gx) continue;
          const [px, py] = this.toPx(dot.along, this.acrossOf(line, dot.along, t));
          ctx.beginPath();
          ctx.arc(px, py, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalCompositeOperation = 'lighter';
      for (const line of this.lines) {
        const front = line.plane === 2;
        ctx.fillStyle = `rgba(${AQUA_RGB},1)`;
        for (const dot of line.dots) {
          if (dot.along < gx || dot.along > L) continue;
          const [px, py] = this.toPx(dot.along, this.acrossOf(line, dot.along, t));
          ctx.beginPath();
          ctx.arc(px, py, front ? 2.4 : 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    // Filter marks: one short tick per lane, lit when a decision crosses it and fading in 600 ms.
    for (let lane = 0; lane < this.lanes; lane++) {
      const b = 1 - (t - this.markTime[lane]) / MARK_FADE;
      if (b <= 0) continue;
      const [px, py] = this.toPx(gx, this.yOut(lane));
      ctx.fillStyle = `rgba(${AQUA_RGB},${clamp(b).toFixed(3)})`;
      if (this.vertical) ctx.fillRect(px - 1.5, py - 1, 3, 2);
      else ctx.fillRect(px - 1, py - 1.5, 2, 3);
    }
  }

  /** Still frame for prefers-reduced-motion: full lines, decisions spread out, some marks already lit. */
  drawStill(ctx: CanvasRenderingContext2D) {
    const t = 6;
    this.now = t;
    this.draw(ctx, t);
  }

  /** Lights a share of the marks in the past, so the still frame reads as already filtered. */
  primeMarks(share = 0.45) {
    const rng = mulberry32(7);
    for (let lane = 0; lane < this.lanes; lane++) {
      if (rng() < share) this.markTime[lane] = 5.6;
    }
  }
}
