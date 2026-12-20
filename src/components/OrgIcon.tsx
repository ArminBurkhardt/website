import type { ReactNode } from 'react';
import type { IconId } from '@/content/icons';

/*
 * One plate style for all marks, after the line engravings of a technical plate: a 32 unit
 * grid, a single line weight (1.65 units, about 1.25px at the 24px they are shown at), cut
 * ends, mitred corners and no fills. Each keeps to a few forms that still read at 24px. They draw in
 * `currentColor`, so they take the ink of the line they stand in.
 */

const STAR = 'M0-4 1-1.38 3.8-1.24 1.62.53 2.35 3.24 0 1.7-2.35 3.24-1.62.53-3.8-1.24-1-1.38Z';
const LEAF = 'M0 0C-1.8-1.6-1.8-4.1 0-5.8 1.8-4.1 1.8-1.6 0 0Z';

/** One branch of the wreath: a stem with four leaves on its outer side, base to tip. */
const branch = (
  <>
    <path d="M14.18 26.34A10.5 10.5 0 0 1 10.75 6.91" />
    <path d={LEAF} transform="translate(11.56 25.52) rotate(-110)" />
    <path d={LEAF} transform="translate(6.91 21.25) rotate(-75)" />
    <path d={LEAF} transform="translate(5.54 15.08) rotate(-40)" />
    <path d={LEAF} transform="translate(7.96 9.25) rotate(-5)" />
  </>
);

const ICONS: Record<IconId, ReactNode> = {
  // A mortarboard whose tassel ends in a node and an edge of a graph.
  degree: (
    <>
      <path d="M15 5 27 10.5 15 16 3 10.5Z" />
      <path d="M7.5 12.6V19c0 2.2 3.4 4 7.5 4s7.5-1.8 7.5-4v-6.4" />
      <path d="M27 10.5v6.2" />
      <circle cx="27" cy="18.7" r="2" />
      <path d="M25.8 20.3 23.9 23.3" />
      <circle cx="22.8" cy="25" r="2" />
    </>
  ),
  // An open book with a ribbon.
  book: (
    <>
      <path d="M16 8.5C13 6.3 8 6 4 7v17.5c4-1 9-.7 12 1.5 3-2.2 8-2.5 12-1.5V7c-4-1-9-.7-12 1.5Z" />
      <path d="M16 8.5V26" />
      <path d="M7.5 11.6c2-.4 4-.2 5.5.5M7.5 15.6c2-.4 4-.2 5.5.5M7.5 19.6c2-.4 4-.2 5.5.5" />
      <path d="M19 12.1c1.5-.7 3.5-.9 5.5-.5M19 16.1c1.5-.7 3.5-.9 5.5-.5" />
      <path d="M21 19.3v8.2l1.8-1.6 1.8 1.6v-8.4" />
    </>
  ),
  // A wreath around a star.
  laurel: (
    <>
      {branch}
      <g transform="matrix(-1 0 0 1 32 0)">{branch}</g>
      <path d={STAR} transform="translate(16 16.5)" />
    </>
  ),
  // A cup with the 2 of the second place.
  trophy: (
    <>
      <path d="M10 5.5h12V12c0 4-2.5 6.5-6 6.5s-6-2.5-6-6.5Z" />
      <path d="M10 7.8H6.3c0 4 1.5 6.2 4.1 6.6M22 7.8h3.7c0 4-1.5 6.2-4.1 6.6" />
      <path d="M16 18.5v4M12.5 26.5v-2.2c0-1 .8-1.8 1.8-1.8h3.4c1 0 1.8.8 1.8 1.8v2.2M10 26.5h12" />
      <path d="M14.3 10c0-1.7 3.4-1.7 3.4.1 0 1.5-3.4 2.5-3.4 4.3h3.5" />
    </>
  ),
  // A medal on its ribbon.
  medal: (
    <>
      <path d="M10.5 3.5h11L18.6 12M10.5 3.5l2.9 8.5M14.3 3.5 16 8.3l1.7-4.8" />
      <circle cx="16" cy="20" r="8" />
      <path d={STAR} transform="translate(16 20.2)" />
    </>
  ),
  // A rosette with a summation sign.
  rosette: (
    <>
      <circle cx="16" cy="12.5" r="8.5" />
      <path d="M19.2 8.7h-6l3.6 3.8-3.6 3.8h6" />
      <path d="M11.2 19.6 9.3 28l3.5-2 2.2 3.2 1-7.6M20.8 19.6l1.9 8.4-3.5-2-2.2 3.2-1-7.6" />
    </>
  ),
  // Two units of a rack on one rail, with a spark for the model that runs in it.
  server: (
    <>
      <rect x="4" y="5" width="24" height="9.5" rx="1.5" />
      <rect x="4" y="17.5" width="24" height="9.5" rx="1.5" />
      <path d="M8.5 14.5v3M23.5 14.5v3" />
      <path d="M8 9.75h7M8 22.25h7M19.5 22.25h4.5" />
      <path d="M22 6.4c.3 2.3 1 3 3.3 3.35-2.3.35-3 1.05-3.3 3.35-.3-2.3-1-3-3.3-3.35 2.3-.35 3-1.05 3.3-3.35Z" />
    </>
  ),
  // A double helix beside the dashes of a sequence alignment.
  helix: (
    <>
      <path d="M6.5 3.5c0 6 10 7 10 12.5s-10 6.5-10 12.5" />
      <path d="M16.5 3.5c0 6-10 7-10 12.5s10 6.5 10 12.5" />
      <path d="M7.2 6h8.6M9.8 13h3.4M7 16h9M9.8 19h3.4M7.2 26h8.6" />
      <path d="M21 7h6.5M21 11.5h3M21 16h6.5M21 20.5h4.5M21 25h2" />
    </>
  ),
  // A microcontroller: package, die, pins and four traces leading off.
  chip: (
    <>
      <rect x="9" y="9" width="14" height="14" rx="1.8" />
      <rect x="13" y="13" width="6" height="6" rx="0.6" />
      <path d="M12.5 9V4.5M16 9V4.5M19.5 9V4.5M12.5 23v4.5M16 23v4.5M19.5 23v4.5" />
      <path d="M9 16H4.5M23 16h4.5" />
      <path d="M9 12.5H6.5L4 10M9 19.5H6.5L4 22M23 12.5h2.5L28 10M23 19.5h2.5L28 22" />
    </>
  ),
  // A blackboard on its stand, with a right triangle and a curve.
  board: (
    <>
      <rect x="4" y="5" width="24" height="16.5" rx="1.2" />
      <path d="M10 21.5 8 27.5M22 21.5l2 6M16 21.5v3" />
      <path d="M8.5 17.5h7v-8ZM13.7 17.5v-1.8h1.8" />
      <path d="M19 17.5c1-5 2.5-7 5-8" />
    </>
  ),
  // A terminal window with a prompt and a cursor.
  terminal: (
    <>
      <rect x="4" y="5.5" width="24" height="21" rx="2" />
      <path d="M4 11h24M7 8.25h1.6M10.4 8.25h1.6" />
      <path d="M8.5 15l3.8 3.3-3.8 3.3M15 21.6h6" />
    </>
  ),
  // Three candlesticks on their axes.
  candles: (
    <>
      <path d="M4.5 4.5v23H28" />
      <rect x="8" y="15.5" width="4" height="6" rx="0.5" />
      <path d="M10 12.5v3M10 21.5v3" />
      <rect x="14.5" y="10" width="4" height="7.5" rx="0.5" />
      <path d="M16.5 7v3M16.5 17.5v3.5" />
      <rect x="21" y="6.5" width="4" height="5.5" rx="0.5" />
      <path d="M23 4v2.5M23 12v3.5" />
    </>
  ),
};

/** A drawn mark for a CV entry; decorative, as the text beside it says what the entry is. */
export function OrgIcon({ id, className }: { id: IconId; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="butt"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      data-icon={id}
    >
      {ICONS[id]}
    </svg>
  );
}
