import { ORG_MARKS } from '@/config/site';
import type { IconId } from '@/content/icons';
import { logos, type LogoId } from '@/content/logos';
import type { Locale, OrgUrl } from '@/content/types';
import { OrgIcon } from './OrgIcon';
import styles from './OrgLink.module.css';

/**
 * Put on the element that holds both halves when the mark and the name are rendered apart
 * (`part="mark"` and `part="text"`): hovering or focusing either one lights up the mark.
 */
export const orgPairClass = styles.pair;

/**
 * An organisation's name with its mark in front: its logo, or the drawn icon where there is
 * no logo or `ORG_MARKS` is `'icons'`. With a `url`, mark and name are one link to the
 * organisation's website. With `children` the text names the organisation and the mark is
 * decorative; without, a logo stands alone and carries `name` as its alt text.
 */
export function OrgLink({
  url,
  logo,
  icon,
  name,
  locale,
  newTab,
  children,
  part = 'all',
}: {
  url?: OrgUrl;
  logo?: LogoId;
  icon?: IconId;
  name?: string;
  locale: Locale;
  /** The dictionary's "(opens in a new tab)", appended to the link's accessible name. */
  newTab: string;
  children?: string;
  /**
   * `'all'` sets mark and name in one link. `'text'` and `'mark'` render one half each, for
   * layouts that place them apart: the name stays the one link in the tab order and in the
   * accessibility tree, the mark is a duplicate click target hidden from both.
   */
  part?: 'all' | 'mark' | 'text';
}) {
  // A logo only ever stands inside the link to its owner's website.
  const image = logo && url && ORG_MARKS === 'mixed' ? logos[logo] : undefined;
  const showMark = part !== 'text';
  const showText = part !== 'mark';
  const content = (
    <>
      {!showMark ? null : image ? (
        // A plain <img>: the files are third-party artwork and must never be inlined.
        <img
          className={styles.logo}
          src={`/logos/${image.file}`}
          width={image.width}
          height={image.height}
          alt={children ? '' : (name ?? '')}
          data-tone={image.tone}
          data-chip={'chip' in image ? image.chip : undefined}
          data-testid="org-mark"
          loading="lazy"
          decoding="async"
        />
      ) : (
        icon && (
          <span className={styles.icon} data-testid="org-mark">
            <OrgIcon id={icon} />
          </span>
        )
      )}
      {showText && children && <span className={styles.text}>{children}</span>}
    </>
  );

  if (!url) return <span className={styles.line}>{content}</span>;

  const href = typeof url === 'string' ? url : url[locale];

  if (part === 'mark') {
    return (
      <a
        className={`${styles.line} ${styles.link}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        data-testid="org-mark-link"
      >
        {content}
      </a>
    );
  }

  return (
    <a
      className={`${styles.line} ${styles.link}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      // Starts with the visible name, so the label still matches what is on the page.
      aria-label={`${children ?? name ?? ''} ${newTab}`}
      data-testid="org-link"
    >
      {content}
    </a>
  );
}
