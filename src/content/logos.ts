import type { Logo } from './types';

/**
 * Organisation logos in `public/logos`, each taken from the organisation's own website (see
 * `public/logos/SOURCES.md`). Only add a logo whose owner allows this use; where a logo policy
 * rules it out, give the entry an `orgUrl` alone and the name becomes a plain link.
 *
 * `tone` says how the mark is shown at rest and under the pointer:
 * - `colour`: an ink silhouette at rest, its own colours on hover and focus.
 * - `mono`: a one-colour mark, kept in the text ink in both states (its owner publishes it in
 *   black and in white).
 * - `tile`: a mark on its own ground, greyed at rest instead of filled in.
 *
 * `chip` puts a paper ground behind the coloured mark in the darkroom, for marks with dark
 * lines that would vanish there.
 */
export const logos = {
  'mpg-boeblingen': { file: `mpg-boeblingen.png`, width: 332, height: 120, tone: `colour` },
  'sinceai-mark': { file: `sinceai-mark.png`, width: 81, height: 128, tone: `mono` },
  sinceai: { file: `sinceai.png`, width: 426, height: 96, tone: `mono` },
  denkbox: { file: `denkbox.png`, width: 126, height: 144, tone: `colour`, chip: true },
  tuequant: { file: `tuequant.svg`, width: 96, height: 96, tone: `tile` },
} as const satisfies Record<string, Logo>;

export type LogoId = keyof typeof logos;
