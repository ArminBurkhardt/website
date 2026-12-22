/**
 * The drawn marks in `src/components/OrgIcon.tsx`. They show what an entry is about (a degree,
 * a prize, a chip) and are no organisation's logo, so they may stand where a logo may not.
 */
export const ICON_IDS = [
  'degree',
  'book',
  'laurel',
  'trophy',
  'medal',
  'rosette',
  'server',
  'helix',
  'chip',
  'board',
  'terminal',
  'candles',
] as const;

export type IconId = (typeof ICON_IDS)[number];
