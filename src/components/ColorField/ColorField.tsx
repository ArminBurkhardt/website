'use client';

import { useEffect, useRef } from 'react';
import { mountCells } from './cells';
import soft from './soft.module.css';
import styles from './ColorField.module.css';

const FORMS = ['eosin', 'violet', 'rose', 'indigo', 'blush'] as const;

/**
 * The hero field: a few large, out-of-focus stains drifting behind the hero, and a handful
 * of cells lying in them at different depths, as on a slide under a lens. The stains are CSS
 * and the cells are one WebGL canvas. Both move only while the hero is on screen, the tab is visible and motion
 * is allowed; `data-state` on the field says which.
 */
export function ColorField() {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = ref.current;
    const canvas = canvasRef.current;
    const hero = node?.parentElement;
    if (!node || !canvas || !hero) return;
    const cells = mountCells(canvas, hero);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = true;

    const sync = () => {
      const running = onScreen && !document.hidden;
      const state = reducedMotion.matches ? 'static' : running ? 'running' : 'paused';
      node.dataset.state = state;
      cells?.setMotion(state);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      sync();
    });
    visibility.observe(node);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', sync);
    sync();

    return () => {
      cells?.destroy();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reducedMotion.removeEventListener('change', sync);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={styles.field}
      aria-hidden="true"
      data-testid="hero-field"
      data-state="running"
    >
      <div className={styles.forms}>
        {FORMS.map((form) => (
          <span key={form} className={`${soft.form} ${styles.form} ${styles[form]}`} />
        ))}
      </div>
      <span className={styles.grain} />
      <canvas ref={canvasRef} className={styles.cell} data-testid="hero-cell" />
    </div>
  );
}
