'use client';

import { useEffect, useRef } from 'react';
import type { Dict } from '@/content/types';
import { DOMAINS } from '@/content/types';
import { buildLattice, pathToDomain, routeToDomain, type LatticeLayout } from './layout';
import { advancePulses, drawFrame, spawnPulse, MAX_PULSES, type Pulse } from './draw';
import { scrollProgress, stepSpring, type Spring } from './scroll';
import { useLatticeHover } from './LatticeContext';
import styles from './Lattice.module.css';

// The waves are a pixel and a quarter wide and move slowly; at 30fps they visibly step,
// so the loop runs at display rate.
// Two milliseconds of slack, or a 60Hz frame that arrives a hair early is skipped and the
// loop drops to 30fps.
const FRAME_BUDGET = 1000 / 60 - 2;

/** Milliseconds between signals: long enough that two or three are in flight at most. */
const SPAWN_MIN = 3200;
const SPAWN_SPREAD = 2400;

/** At or below this width the hovered route is not drawn - matches the phone breakpoint. */
const NARROW = 720;

/** Where the single frozen signal sits in the static frame shown under reduced motion. */
const STILL_POSITION = 2.5;

export function Lattice({ dict }: { dict: Dict }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderRef = useRef<(() => void) | null>(null);
  const { domain } = useLatticeHover();
  const domainRef = useRef(domain);
  domainRef.current = domain;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Fallbacks only - the real values are read from the tokens in globals.css.
    let faint = '#69636f';
    let accent = '#ad2f57';
    let signal = '#3a3888';
    let opacity = 0.2;

    const readTokens = () => {
      const root = getComputedStyle(document.documentElement);
      faint = root.getPropertyValue('--lattice').trim() || faint;
      accent = root.getPropertyValue('--accent').trim() || accent;
      signal = root.getPropertyValue('--signal').trim() || signal;
      opacity = Number(root.getPropertyValue('--lattice-opacity')) || opacity;
    };

    let layout: LatticeLayout = { nodes: [], edges: [], columns: 0 };
    let pulses: Pulse[] = [];
    let dpr = 1;
    let narrow = false;
    let frames = 0;
    let raf = 0;
    let last = 0;
    let accumulator = 0;

    const random = Math.random;

    // The scroll handler only records where we are; the animation frame does the spring and
    // the drawing, so scrolling never triggers work of its own.
    let targetProgress = 0;
    let spring: Spring = { value: 0, velocity: 0 };
    let elapsed = 0;
    let nextSpawnAt = 700;

    const readScroll = () => {
      targetProgress = scrollProgress(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
    };

    const render = (delta: number) => {
      const hovered = domainRef.current;
      // On a phone the diagram sits right behind the text, where a lit route would cross it.
      const highlight =
        hovered && !narrow ? pathToDomain(layout, hovered) : new Set<string>();
      if (!reduced && delta > 0) {
        spring = stepSpring(spring, targetProgress, delta);
        elapsed += delta;
        pulses = advancePulses(pulses, delta);
        if (pulses.length < MAX_PULSES && elapsed >= nextSpawnAt) {
          // While a project is hovered, new signals take the route to its domain.
          const route = hovered ? routeToDomain(layout, hovered) : undefined;
          pulses.push(spawnPulse(layout, random, route));
          nextSpawnAt = elapsed + SPAWN_MIN + random() * SPAWN_SPREAD;
        }
      }
      // The topology is fixed: no idle drift, only the slow scroll tilt at the rim.
      // Reduced motion parks even that at its midpoint.
      drawFrame(ctx, layout, pulses, {
        faint,
        accent,
        signal,
        opacity,
        highlight,
        dpr,
        motion: { progress: reduced ? 0.5 : spring.value, time: 0, drift: 0 },
      });
      frames += 1;
      canvas.setAttribute('data-frames', String(frames));
      canvas.setAttribute('data-sway', spring.value.toFixed(3));
    };

    renderRef.current = () => render(0);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      narrow = rect.width <= NARROW;
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      readTokens(); // the opacity token changes at the phone breakpoint
      layout = buildLattice(rect.width, rect.height);
      // Routes name edges of the old layout only by id, and ids survive a rebuild, so
      // signals in flight carry on. The static frame gets one signal, frozen mid-route.
      if (reduced) {
        pulses = [{ ...spawnPulse(layout, () => 0.5), s: STILL_POSITION }];
      }
      readScroll(); // a resize changes the page height, so the progress denominator moves too
      render(0);
    };

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      const delta = last === 0 ? 16 : time - last;
      last = time;
      accumulator += delta;
      if (accumulator < FRAME_BUDGET) return;
      render(accumulator);
      accumulator = 0;
    };

    const start = () => {
      if (reduced || raf !== 0) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (raf !== 0) cancelAnimationFrame(raf);
      raf = 0;
    };

    // The canvas is fixed to the viewport, so it is always on screen - only a hidden tab
    // is worth pausing for.
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    };

    // The theme toggle rewrites the tokens on <html>; re-read them and repaint.
    const themeObserver = new MutationObserver(() => {
      readTokens();
      render(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    readTokens();
    resize();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });
    // Reduced motion keeps the diagram still, so there is nothing for scrolling to drive.
    if (!reduced) window.addEventListener('scroll', readScroll, { passive: true });
    start();

    return () => {
      stop();
      themeObserver.disconnect();
      clearTimeout(resizeTimer);
      renderRef.current = null;
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', readScroll);
    };
  }, []);

  // Repaint on hover changes even while the animation loop is stopped.
  useEffect(() => {
    renderRef.current?.();
  }, [domain]);

  return (
    <div className={styles.wrap}>
      <canvas ref={canvasRef} className={styles.canvas} data-testid="lattice" aria-hidden="true" />
      <p className={styles.labels} data-testid="lattice-labels">
        {dict.a11y.latticeAlt} {DOMAINS.map((key) => dict.domains[key]).join(' · ')}
      </p>
    </div>
  );
}
