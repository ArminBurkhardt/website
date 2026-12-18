import type { Dict, Locale } from './types.ts';

const de: Dict = {
  meta: {
    title: 'Armin Burkhardt',
    description:
      'Informatikstudent und Machine Learning Engineer in Tübingen; ich entwickle ML- und LLM-Systeme für Bereiche wie Medizin, Recht und Finanzen.',
  },
  a11y: {
    skipToContent: 'Zum Inhalt springen',
    themeToLight: 'Zur hellen Ansicht wechseln',
    themeToDark: 'Zur dunklen Ansicht wechseln',
    localeSwitch: 'Switch to English',
    latticeAlt:
      'Dekorative Grafik eines Routing-Netzwerks mit vier Endpunkten: Quant, ML, Recht und Barrierefreiheit.',
  },
  notFound: {
    metaTitle: 'Seite nicht gefunden · Armin Burkhardt',
    heading: 'Seite nicht gefunden',
    body: 'Diese Seite existiert nicht (oder nicht mehr).',
    home: 'Zur Startseite',
  },
  hero: {
    kicker: 'Informatikstudent · Universität Tübingen',
    name: 'Armin Burkhardt',
    positioning:
      'Ich entwickle ML- und LLM-Systeme; besonders interessiert mich ihr Einsatz dort, wo Fehler teuer sind, wie in Medizin, Recht und Finanzen.',
    scroll: 'Scrollen',
  },
  intro: {
    index: '01',
    label: 'Über mich',
    body: 'Ich studiere Informatik an der Universität Tübingen und arbeite als Machine Learning Engineer bei der DenkBox GmbH. Besonders interessiert mich, wie sich moderne Machine-Learning-Modelle in komplexen Bereichen bewähren, in denen Fehler teuer sind (wie Finanzen, Recht oder Medizin). Darüber hinaus baue ich mit meinem Mitgründer die Tübingen Quant Society auf; als studentische Initiative schließen wir dort die Lücke zwischen Theorie und Praxis.',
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
      'Computer science student and machine learning engineer in Tübingen; I build ML and LLM systems for domains like medicine, law and finance.',
  },
  a11y: {
    skipToContent: 'Skip to content',
    themeToLight: 'Switch to light appearance',
    themeToDark: 'Switch to dark appearance',
    localeSwitch: 'Auf Deutsch wechseln',
    latticeAlt:
      'Decorative graphic of a routing network with four endpoints: Quant, ML, Law and Access.',
  },
  notFound: {
    metaTitle: 'Page not found · Armin Burkhardt',
    heading: 'Page not found',
    body: 'This page does not exist (or no longer exists).',
    home: 'Back to the start page',
  },
  hero: {
    kicker: 'Computer Science Student · University of Tübingen',
    name: 'Armin Burkhardt',
    positioning:
      'I build ML and LLM systems; I am most interested in using them where mistakes are expensive, like medicine, law and finance.',
    scroll: 'Scroll',
  },
  intro: {
    index: '01',
    label: 'About',
    body: 'I study computer science at the University of Tübingen and work as a machine learning engineer at DenkBox GmbH. I am most interested in how modern machine learning models hold up in complex domains where mistakes are expensive (like finance, law or medicine). Alongside that, I am building the Tübingen Quant Society with my co-founder; as a student initiative, we close the gap between theory and practice.',
    facts: [
      { label: 'Studies', value: 'B.Sc. Computer Science, University of Tübingen, 2024 - 2027' },
      { label: 'Role', value: 'Machine Learning Engineer, DenkBox GmbH' },
      { label: 'Focus', value: 'ML and LLM systems · ML in medicine and law · Quant finance' },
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
    defaultPendingNote: 'The repository will be published soon.',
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
