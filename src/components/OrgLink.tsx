import type { ReactNode } from 'react';
import type { Locale, OrgUrl } from '@/content/types';
import { logos, type LogoId } from '@/content/logos';
import styles from './OrgLink.module.css';

/**
 * An organisation's name and logo as one link to its website. With `children` the text names
 * the organisation and the logo is decorative; without, the logo stands alone and carries
 * `name` as its alt text.
 */
export function OrgLink({
  url,
  logo,
  name,
  locale,
  newTab,
  children,
}: {
  url: OrgUrl;
  logo?: LogoId;
  name?: string;
  locale: Locale;
  /** The dictionary's "(opens in a new tab)", read after the name. */
  newTab: string;
  children?: ReactNode;
}) {
  const mark = logo ? logos[logo] : undefined;
  return (
    <a
      className={styles.link}
      href={typeof url === 'string' ? url : url[locale]}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="org-link"
    >
      {mark && (
        // A plain <img>: the files are third-party artwork and must never be inlined.
        <img
          className={styles.logo}
          src={`/logos/${mark.file}`}
          width={mark.width}
          height={mark.height}
          alt={children ? '' : (name ?? '')}
          data-tone={mark.tone}
          data-chip={'chip' in mark ? mark.chip : undefined}
          loading="lazy"
          decoding="async"
        />
      )}
      {children && <span className={styles.text}>{children}</span>}
      <span className={styles.hidden}> {newTab}</span>
    </a>
  );
}
