'use client';

import type { CSSProperties } from 'react';
import { LINKS } from '@/config/site';
import type { Dict } from '@/content/types';
import { useReveal } from '@/hooks/useReveal';
import { SectionHeading } from './SectionHeading';
import styles from './Links.module.css';

const items = [
  { key: 'linkedin', href: LINKS.linkedin },
  { key: 'github', href: LINKS.github },
] as const;

/** `https://github.com/ArminBurkhardt/` -> `github.com/ArminBurkhardt`, shown beside the link. */
function address(href: string) {
  const url = new URL(href);
  return `${url.hostname.replace(/^www\./, '')}${url.pathname.replace(/\/$/, '')}`;
}

export function Links({ dict }: { dict: Dict }) {
  const { ref, revealed } = useReveal<HTMLElement>();

  return (
    <section
      id="links"
      ref={ref}
      data-revealed={revealed}
      className={styles.section}
      aria-labelledby="links-heading"
    >
      <SectionHeading index={dict.links.index} label={dict.links.label} id="links-heading" />
      <ul className={styles.list}>
        {items.map((item, index) => (
          <li key={item.key} className={styles.item} style={{ '--i': index } as CSSProperties}>
            <a className={styles.link} href={item.href} target="_blank" rel="noopener noreferrer">
              <span className={styles.name}>{dict.links[item.key]}</span>
              <span aria-hidden="true" className={`mono ${styles.address}`}>
                {address(item.href)}
              </span>
              <span aria-hidden="true" className={styles.arrow}>
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
