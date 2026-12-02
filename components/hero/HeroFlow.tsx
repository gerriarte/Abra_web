'use client';

/**
 * Canvas layer of the hero. Decorative (aria-hidden); the copy carries the meaning.
 * Renders into the hero section (its parent), which has a fixed height, so it causes no layout shift.
 */

import { useEffect, useRef } from 'react';
import { FlowEngine } from './flowEngine';

const MAX_DPR = 2;
const INTRO_SECONDS = 1.2;
const SLOW_FRAME_MS = 20;
const SLOW_WINDOW = 60;
const MAX_DOWNSHIFTS = 2;
const DOWNSHIFT = 0.7;

export default function HeroFlow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.parentElement;
    if (!canvas || !section) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = new FlowEngine();
    const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMQ = window.matchMedia('(max-width: 767px)');

    let t = 0;
    let last = 0;
    let raf = 0;
    let running = false;
    let inView = true;
    let density = 1;
    let downshifts = 0;
    let slowSum = 0;
    let slowCount = 0;

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.resize(rect.width, rect.height, mobileMQ.matches);
      if (density !== 1) engine.setDensity(density);
      if (reduceMQ.matches) {
        engine.primeMarks();
        engine.drawStill(ctx);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const rawMs = now - last;
      last = now;
      const dt = Math.min(0.05, rawMs / 1000);
      t += dt;
      if (t > INTRO_SECONDS) engine.step(dt, t);
      engine.draw(ctx, t);

      // Adaptive quality: if frames stay slow, thin out the lines (at most twice).
      slowSum += rawMs;
      slowCount++;
      if (slowCount === SLOW_WINDOW) {
        if (slowSum / SLOW_WINDOW > SLOW_FRAME_MS && downshifts < MAX_DOWNSHIFTS) {
          density *= DOWNSHIFT;
          downshifts++;
          engine.setDensity(density);
        }
        slowSum = 0;
        slowCount = 0;
      }

      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceMQ.matches || !inView || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    layout();
    start();

    // Pause when the hero is off screen or the tab is hidden.
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(section);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Relayout after resizes settle (150 ms debounce).
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(layout, 150);
    });
    ro.observe(section);

    const onMotionChange = () => {
      layout();
      if (reduceMQ.matches) stop();
      else start();
    };
    reduceMQ.addEventListener('change', onMotionChange);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      reduceMQ.removeEventListener('change', onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
