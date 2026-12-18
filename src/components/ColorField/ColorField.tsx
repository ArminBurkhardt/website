'use client';

import { useEffect, useRef } from 'react';
import styles from './ColorField.module.css';

const FORMS = ['eosin', 'violet', 'rose', 'indigo', 'blush'] as const;

/**
 * The hero colour field: a few large, out-of-focus stains drifting behind the hero. It is
 * all CSS; this component only pauses the drift while the hero is off screen or the tab is
 * hidden. Reduced motion is handled in the stylesheet.
 */
export function ColorField() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = true;

    const sync = () => {
      const running = onScreen && !document.hidden;
      node.dataset.state = reducedMotion.matches ? 'static' : running ? 'running' : 'paused';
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
          <span key={form} className={`${styles.form} ${styles[form]}`} />
        ))}
      </div>
      <span className={styles.grain} />
    </div>
  );
}
