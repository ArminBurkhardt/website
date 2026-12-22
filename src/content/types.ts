import type { IconId } from './icons';
import type { LogoId } from './logos';

export type Locale = 'de' | 'en';
export const LOCALES: readonly Locale[] = ['de', 'en'];

export type Domain = 'quant' | 'ml' | 'law' | 'access';
export const DOMAINS: readonly Domain[] = ['quant', 'ml', 'law', 'access'];

/** `prototype` is finished but not running anywhere, such as a hackathon project. */
export type Status = 'live' | 'wip' | 'prototype';

export type LogoTone = 'colour' | 'mono' | 'tile';

/** A file in `public/logos` with its pixel size; see `logos.ts` for `tone` and `chip`. */
export type Logo = {
  file: string;
  width: number;
  height: number;
  tone: LogoTone;
  chip?: boolean;
};

/** An official website: one URL, or one per locale where the site has both languages. */
export type OrgUrl = string | Record<Locale, string>;

export type ProjectCopy = {
  title: string;
  tagline: string;
  body: string;
  stack: string[];
  /** Shown instead of links while the repository is not public yet. */
  pendingNote?: string;
};

export type ProjectLinks = {
  /** Paste a public repository URL here to turn the note into a link. */
  repo: string | null;
  site: string | null;
};

export type Project = {
  id: string;
  year: string;
  domain: Domain;
  status: Status;
  links: ProjectLinks;
  /** The organisation behind the project's occasion; its logo links to its website. */
  org?: { name: string; url: OrgUrl; logo: LogoId };
  de: ProjectCopy;
  en: ProjectCopy;
};

export type Fact = { label: string; value: string };

export type SkillGroup = { label: string; items: string[] };

export type CvGroup = 'education' | 'awards' | 'experience' | 'engagement';
export const CV_GROUPS: readonly CvGroup[] = ['education', 'awards', 'experience', 'engagement'];

export type CvCopy = {
  title: string;
  org: string;
  /** Written out per locale, e.g. `Okt. 2024 - Aug. 2027` / `Oct 2024 - Aug 2027`. */
  period: string;
  /** Work mode such as `Hybrid` or `Vor Ort`. */
  mode?: string;
  detail?: string;
  /** Bullet points under the entry, same count in both locales. */
  points?: string[];
};

export type CvEntry = {
  id: string;
  group: CvGroup;
  /** Current grade on the German scale (1.0 is best), formatted per locale. */
  grade?: number;
  /** Official website of the organisation in `org`; turns the org line into a link. */
  orgUrl?: OrgUrl;
  /** Logo shown beside the org line. Needs `orgUrl`, and must be the logo of that organisation. */
  logo?: LogoId;
  /** Drawn mark for what the entry is about; shown where there is no logo, or instead of it. */
  icon: IconId;
  de: CvCopy;
  en: CvCopy;
};

export type Dict = {
  meta: { title: string; description: string };
  a11y: {
    skipToContent: string;
    themeToLight: string;
    themeToDark: string;
    localeSwitch: string;
    /** Read after the name of a link that leaves the site, e.g. `(opens in a new tab)`. */
    newTab: string;
  };
  notFound: { metaTitle: string; heading: string; body: string; home: string };
  hero: {
    kicker: string;
    name: string;
    positioning: string;
    scroll: string;
  };
  intro: { index: string; label: string; body: string; facts: Fact[] };
  cv: {
    index: string;
    label: string;
    groups: Record<CvGroup, string>;
    gradeLabel: string;
    gradeScale: string;
  };
  projects: {
    index: string;
    label: string;
    repo: string;
    site: string;
    statusLive: string;
    statusWip: string;
    statusPrototype: string;
    defaultPendingNote: string;
  };
  skills: { index: string; label: string; groups: SkillGroup[] };
  links: { index: string; label: string; linkedin: string; github: string };
  footer: { copyright: string; place: string };
  sections: {
    start: string;
    intro: string;
    cv: string;
    projects: string;
    skills: string;
    links: string;
  };
  domains: Record<Domain, string>;
};
