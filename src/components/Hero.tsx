'use client';

import type { CSSProperties } from 'react';
import type { Dict } from '@/content/types';
import { useScrolled } from '@/hooks/useScrolled';
import { ColorField } from './ColorField/ColorField';
import styles from './Hero.module.css';

export function Hero({ dict }: { dict: Dict }) {
  const scrolled = useScrolled();
  return (
    <section id="start" className={styles.hero} aria-labelledby="hero-name">
      <ColorField />
      <div className={styles.inner}>
        <div className={styles.plate}>
          <p className={`mono ${styles.kicker}`} style={{ '--i': 0 } as CSSProperties} data-cell-avoid>
            {dict.hero.kicker}
          </p>
          <h1 id="hero-name" className={styles.name} style={{ '--i': 1 } as CSSProperties} data-cell-avoid>
            {dict.hero.name}
          </h1>
          <p className={styles.positioning} style={{ '--i': 2 } as CSSProperties} data-cell-avoid>
            {dict.hero.positioning}
          </p>
        </div>
        <div className={styles.foot} style={{ '--i': 3 } as CSSProperties}>
          <p className={`mono ${styles.scroll}`} data-cell-avoid data-hidden={scrolled} aria-hidden={scrolled}>
            <span aria-hidden="true" className={styles.scrollLine} />
            {dict.hero.scroll}
          </p>
        </div>
      </div>
    </section>
  );
}
