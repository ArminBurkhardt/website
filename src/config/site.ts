export const DEFAULT_LOCALE = 'de' as const;

/** Single source of truth for the theme the site loads with. Flip to 'light' to change it. */
export const DEFAULT_THEME: 'dark' | 'light' = 'light';

/** Browser chrome colour per theme - keep in step with --bg in src/app/globals.css. */
export const THEME_COLOR = { light: '#f5f2ec', dark: '#121019' } as const;

export const SITE_URL = 'https://arminburkhardt.com';

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/armin-burkhardt-b0472a413/',
  github: 'https://github.com/ArminBurkhardt/',
} as const;

/**
 * Which marks stand in front of the organisations in the CV. `'mixed'` shows an organisation's
 * own logo where `src/content/logos.ts` has one and the drawn icon everywhere else; `'icons'`
 * shows the drawn icons throughout and no third-party logo anywhere.
 */
export const ORG_MARKS: 'mixed' | 'icons' = 'mixed';
