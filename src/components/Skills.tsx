'use client';

import type { Dict } from '@/content/types';
import { useReveal } from '@/hooks/useReveal';
import { SectionHeading } from './SectionHeading';
import styles from './Skills.module.css';

export function Skills({ dict }: { dict: Dict }) {
  const { ref, revealed } = useReveal<HTMLElement>();
  return (
    <section
      id="skills"
      ref={ref}
      data-revealed={revealed}
      className={styles.section}
      aria-labelledby="skills-heading"
    >
      <SectionHeading index={dict.skills.index} label={dict.skills.label} id="skills-heading" />
      <dl className={styles.groups}>
        {dict.skills.groups.map((group) => (
          <div key={group.label} className={styles.group} data-testid="skill-group">
            <dt className={`mono ${styles.label}`}>{group.label}</dt>
            <dd className={styles.value}>
              <ul className={styles.items}>
                {group.items.map((item) => (
                  <li key={item} className={styles.item} data-testid="skill">
                    {item}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
