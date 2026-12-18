import type { Dict, Locale } from './types.ts';

const de: Dict = {
  meta: {
    title: 'Armin Burkhardt',
    description:
      'Informatikstudent und Machine Learning Engineer in Tübingen. ML- und LLM-Systeme sowie ihr Einsatz in Medizin, Recht und Finanzen.',
  },
  a11y: {
    skipToContent: 'Zum Inhalt springen',
    themeToLight: 'Zur hellen Ansicht wechseln',
    themeToDark: 'Zur dunklen Ansicht wechseln',
    localeSwitch: 'Switch to English',
    latticeAlt:
      'Dekorative Darstellung eines Routing-Netzwerks mit den Endpunkten Quant, ML, Recht und Barrierefreiheit.',
  },
  notFound: {
    metaTitle: 'Seite nicht gefunden - Armin Burkhardt',
    heading: 'Seite nicht gefunden',
    body: 'Diese Seite existiert nicht - oder nicht mehr.',
    home: 'Zur Startseite',
  },
  hero: {
    kicker: 'Informatikstudent · Tübingen',
    name: 'Armin Burkhardt',
    positioning:
      'Ich baue ML- und LLM-Systeme und interessiere mich dafür, sie dort einzusetzen, wo Fehler teuer sind: in Medizin, Recht und Finanzen.',
    scroll: 'Scrollen',
    figureLabel: 'Abb. 1',
    figure: 'Sparse Routing: Ein Gate leitet jedes Signal nur über wenige Pfade weiter.',
  },
  intro: {
    index: '01',
    label: 'Über mich',
    body: 'Ich studiere Informatik in Tübingen. Am meisten interessiert mich, was passiert, wenn moderne Machine Learning Modelle in Bereiche kommen, in denen es komplex wird und Fehler teuer sind - Finanzen, Recht, Medizin, etc. Parallel baue ich mit meinem Mitgründer die Tübingen Quant Society auf, eine studentische Initiative, die genau die Lücke zwischen Theorie und Praxis schließt.',
    facts: [
      { label: 'Studium', value: 'B.Sc. Informatik, Universität Tübingen, 2024 - 2027' },
      { label: 'Rolle', value: 'Machine Learning Engineer, DenkBox GmbH' },
      { label: 'Fokus', value: 'ML- und LLM-Systeme · ML in Medizin und Recht · Quant Finance' },
      { label: 'Stipendium', value: 'Studienstiftung des deutschen Volkes' },
      { label: 'Initiative', value: 'Tübingen Quant Society e.V., Mitgründer & Vorstand' },
    ],
  },
  cv: {
    index: '03',
    label: 'Lebenslauf',
    groups: {
      education: 'Ausbildung',
      awards: 'Stipendien & Auszeichnungen',
      experience: 'Lehre & Berufserfahrung',
      engagement: 'Engagement',
    },
    gradeLabel: 'Notenschnitt, aktuell',
    gradeScale: 'Deutsche Notenskala, 1,0 ist die Bestnote',
  },
  projects: {
    index: '02',
    label: 'Projekte',
    repo: 'Repository',
    site: 'Website',
    statusLive: 'Live',
    statusWip: 'In Arbeit',
    defaultPendingNote: 'Das Repository wird bald veröffentlicht.',
  },
  skills: {
    index: '04',
    label: 'Kenntnisse',
    groups: [
      {
        label: 'Programmierung',
        items: ['Python', 'C++', 'Kotlin', 'Java', 'Scala', 'R', 'Scheme', 'JavaScript/TypeScript'],
      },
      {
        label: 'Technologien',
        items: [
          'PyTorch',
          'CUDA-Inferenz & Quantisierung',
          'Retrieval-Augmented Generation',
          'SQLite',
          'Neo4j',
          'Next.js',
          'Android/Jetpack Compose',
          'git',
          'Docker',
        ],
      },
      { label: 'Sprachen', items: ['Deutsch (Muttersprache)', 'Englisch (fließend, verhandlungssicher)', 'Latein'] },
      {
        label: 'Interessen',
        items: ['ML- und LLM-Systeme', 'Quant Finance', 'ML in Medizin und Recht', 'Reisen und Kulinarik'],
      },
    ],
  },
  links: {
    index: '05',
    label: 'Kontakt',
    linkedin: 'LinkedIn',
    github: 'GitHub',
  },
  footer: { copyright: '© 2026 Armin Burkhardt', place: 'Tübingen' },
  sections: {
    start: 'Start',
    intro: 'Über mich',
    cv: 'Lebenslauf',
    projects: 'Projekte',
    skills: 'Kenntnisse',
    links: 'Kontakt',
  },
  domains: { quant: 'Quant', ml: 'ML', law: 'Recht', access: 'Access' },
};

const en: Dict = {
  meta: {
    title: 'Armin Burkhardt',
    description:
      'Computer science student and machine learning engineer in Tübingen. ML and LLM systems, and putting them to work in medicine, law and finance.',
  },
  a11y: {
    skipToContent: 'Skip to content',
    themeToLight: 'Switch to light appearance',
    themeToDark: 'Switch to dark appearance',
    localeSwitch: 'Auf Deutsch wechseln',
    latticeAlt:
      'Decorative rendering of a routing network terminating in Quant, ML, Law and Access.',
  },
  notFound: {
    metaTitle: 'Page not found - Armin Burkhardt',
    heading: 'Page not found',
    body: 'This page does not exist - or does not exist any more.',
    home: 'Back to the start page',
  },
  hero: {
    kicker: 'Computer Science Student · Tübingen',
    name: 'Armin Burkhardt',
    positioning:
      'I build ML and LLM systems, and I care most about putting them to work where mistakes are expensive: medicine, law and finance.',
    scroll: 'Scroll',
    figureLabel: 'Fig. 1',
    figure: 'Sparse routing: a gate sends each signal down only a few paths.',
  },
  intro: {
    index: '01',
    label: 'About',
    body: 'I study computer science in Tübingen. What interests me most is what happens when modern machine learning models reach complex domains where mistakes are expensive - trading, law, medicine, etc. Alongside that I am building the Tübingen Quant Society with a fellow student, a student initiative that closes exactly that gap between theory and practice.',
    facts: [
      { label: 'Studies', value: 'B.Sc. Computer Science, University of Tübingen, 2024 - 2027' },
      { label: 'Role', value: 'Machine Learning Engineer, DenkBox GmbH' },
      { label: 'Focus', value: 'ML & LLM systems · ML in medicine and law · Quant finance' },
      { label: 'Scholarship', value: 'German Academic Scholarship Foundation' },
      { label: 'Initiative', value: 'Tübingen Quant Society e.V., Founding Partner & Board' },
    ],
  },
  cv: {
    index: '03',
    label: 'CV',
    groups: {
      education: 'Education',
      awards: 'Scholarships & Awards',
      experience: 'Teaching & Experience',
      engagement: 'Engagement',
    },
    gradeLabel: 'Current grade average',
    gradeScale: 'German grading scale, where 1.0 is the top grade',
  },
  projects: {
    index: '02',
    label: 'Projects',
    repo: 'Repository',
    site: 'Website',
    statusLive: 'Live',
    statusWip: 'In progress',
    defaultPendingNote: 'The repository is releasing soon.',
  },
  skills: {
    index: '04',
    label: 'Skills',
    groups: [
      {
        label: 'Programming',
        items: ['Python', 'C++', 'Kotlin', 'Java', 'Scala', 'R', 'Scheme', 'JavaScript/TypeScript'],
      },
      {
        label: 'Technologies',
        items: [
          'PyTorch',
          'CUDA inference & quantization',
          'Retrieval-Augmented Generation',
          'SQLite',
          'Neo4j',
          'Next.js',
          'Android/Jetpack Compose',
          'git',
          'Docker',
        ],
      },
      { label: 'Languages', items: ['German (native)', 'English (fluent, business proficient)', 'Latin'] },
      {
        label: 'Interests',
        items: ['ML and LLM systems', 'Quant finance', 'ML in medicine and law', 'Travel and cuisine'],
      },
    ],
  },
  links: { index: '05', label: 'Contact', linkedin: 'LinkedIn', github: 'GitHub' },
  footer: { copyright: '© 2026 Armin Burkhardt', place: 'Tübingen' },
  sections: {
    start: 'Start',
    intro: 'About',
    cv: 'CV',
    projects: 'Projects',
    skills: 'Skills',
    links: 'Contact',
  },
  domains: { quant: 'Quant', ml: 'ML', law: 'Law', access: 'Access' },
};

export const dictionaries: Record<Locale, Dict> = { de, en };

export function getDict(locale: Locale): Dict {
  return dictionaries[locale];
}
