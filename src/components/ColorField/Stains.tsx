import type { CSSProperties, ReactNode } from 'react';
import soft from './soft.module.css';
import styles from './Stains.module.css';

type Tone = 'eosin' | 'rose' | 'violet' | 'indigo';
/** Centre as a percentage of the band (x may lie beyond an edge), size in `vw`, weight 0-1. */
type Stain = { tone: Tone; x: number; y: number; w: number; h: number; weight?: number };

/**
 * Where the stains lie in each band of the page. They are anchored to the band, so they
 * keep their place when the page gets longer. The centres sit at or beyond the side edges
 * and near the gaps between sections, which keeps the text column on nearly plain ground.
 */
const BANDS = {
  intro: [
    { tone: 'rose', x: 96, y: -4, w: 78, h: 60 },
    { tone: 'violet', x: -8, y: 52, w: 56, h: 74, weight: 0.8 },
  ],
  projects: [
    { tone: 'eosin', x: 106, y: 6, w: 60, h: 66 },
    { tone: 'indigo', x: -10, y: 48, w: 50, h: 70, weight: 0.7 },
    { tone: 'rose', x: 104, y: 86, w: 64, h: 60 },
  ],
  cv: [
    { tone: 'violet', x: -6, y: 8, w: 58, h: 70, weight: 0.8 },
    { tone: 'eosin', x: 108, y: 34, w: 56, h: 76 },
    { tone: 'rose', x: -8, y: 62, w: 60, h: 68 },
    { tone: 'indigo', x: 106, y: 90, w: 52, h: 66, weight: 0.7 },
  ],
  skills: [
    { tone: 'eosin', x: -8, y: 30, w: 58, h: 64 },
    { tone: 'violet', x: 106, y: 82, w: 54, h: 60, weight: 0.8 },
  ],
  links: [
    { tone: 'rose', x: -6, y: 44, w: 60, h: 56 },
    { tone: 'eosin', x: 104, y: 70, w: 62, h: 50, weight: 0.9 },
  ],
} satisfies Record<string, Stain[]>;

/**
 * One band of the page with its stains behind it: the hero's colour field, carried on
 * down the page. The stains stand still and scroll with the text.
 */
export function Stained({ band, children }: { band: keyof typeof BANDS; children: ReactNode }) {
  return (
    <div className={styles.band}>
      <div className={styles.stains} aria-hidden="true" data-testid="page-stains">
        {BANDS[band].map((stain: Stain, index) => (
          <span
            key={index}
            className={`${soft.form} ${styles.stain}`}
            data-tone={stain.tone}
            style={
              {
                '--x': `${stain.x}%`,
                '--y': `${stain.y}%`,
                '--w-vw': stain.w,
                '--h-vw': stain.h,
                '--weight': stain.weight ?? 1,
              } as CSSProperties
            }
          />
        ))}
        <span className={styles.grain} />
      </div>
      {children}
    </div>
  );
}
