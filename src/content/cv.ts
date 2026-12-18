import type { CvEntry } from './types';

/**
 * The file to edit when the CV changes. Entries render grouped in `CV_GROUPS` order and,
 * within a group, in the order listed here - newest first.
 */
export const cv: readonly CvEntry[] = [
  {
    id: `bsc-informatik`,
    group: `education`,
    grade: 1.08,
    de: {
      title: `B.Sc. Informatik`,
      org: `Eberhard Karls Universität Tübingen`,
      period: `Okt. 2024 - Aug. 2027`,
      points: [`Schwerpunkt Machine Learning & Intelligente Systeme`, `Voraussichtlicher Abschluss: August 2027`],
    },
    en: {
      title: `B.Sc. Computer Science`,
      org: `University of Tübingen`,
      period: `Oct 2024 - Aug 2027`,
      points: [`Focus on Machine Learning & Intelligent Systems`, `Expected graduation: August 2027`],
    },
  },
  {
    id: `abitur`,
    group: `education`,
    de: {
      title: `Abitur`,
      org: `Max-Planck-Gymnasium Böblingen`,
      period: `2016 - 2024`,
      points: [`Abschlussnote 1,0`, `Leistungskurse: Mathematik, Informatik, Englisch`],
    },
    en: {
      title: `Abitur (General Higher Education Entrance Qualification)`,
      org: `Max-Planck-Gymnasium Böblingen`,
      period: `2016 - 2024`,
      points: [`Final grade 1.0, the best possible`, `Advanced courses: Mathematics, Computer Science, English`],
    },
  },
  {
    id: `studienstiftung`,
    group: `awards`,
    de: {
      title: `Stipendiat der Studienstiftung des deutschen Volkes`,
      org: `Studienstiftung des deutschen Volkes`,
      period: `ab Jan. 2027`,
      detail: `Deutschlands größtes Begabtenförderungswerk; Aufnahme auf Vorschlag der Fakultät (ca. die besten 2 %).`,
    },
    en: {
      title: `Scholar, German Academic Scholarship Foundation`,
      org: `Studienstiftung des deutschen Volkes`,
      period: `from Jan 2027`,
      detail: `Germany's largest merit-based scholarship foundation; admitted via faculty nomination (approx. top 2%).`,
    },
  },
  {
    id: `sinceai-hackathon`,
    group: `awards`,
    de: {
      title: `2. Platz, FORCIT Challenge`,
      org: `SinceAI Hackathon 2026, Finnland`,
      period: `Nov. 2026`,
      detail: `Internationaler Hackathon mit über 1.500 Teilnehmenden und 15 Unternehmens-Challenges; Zweierteam, 1.500 € Preisgeld.`,
    },
    en: {
      title: `2nd Place, FORCIT Challenge`,
      org: `SinceAI Hackathon 2026, Finland`,
      period: `Nov 2026`,
      detail: `International hackathon with over 1,500 participants and 15 company challenges; team of two, €1,500 prize.`,
    },
  },
  {
    id: `deutschlandstipendium`,
    group: `awards`,
    de: {
      title: `Deutschlandstipendium`,
      org: `Universität Tübingen`,
      period: `Okt. 2026`,
      detail: `Leistungsstipendium für besonders begabte Studierende.`,
    },
    en: {
      title: `Deutschlandstipendium`,
      org: `University of Tübingen`,
      period: `Oct 2026`,
      detail: `Merit-based national scholarship.`,
    },
  },
  {
    id: `math-award`,
    group: `awards`,
    de: {
      title: `Preis für hervorragende Leistungen im Leistungsfach Mathematik`,
      org: `Abitur`,
      period: `2023`,
    },
    en: {
      title: `Award for excellence in advanced mathematics`,
      org: `Abitur`,
      period: `2023`,
    },
  },
  {
    id: `denkbox`,
    group: `experience`,
    de: {
      title: `Machine Learning Engineer`,
      org: `DenkBox GmbH, Early-Stage-Startup im Cyber Valley`,
      period: `Sept. 2026 - heute`,
      detail: `Datenschutzorientierter On-Premise-LLM-Assistent für Organisationen mit sensiblen Daten.`,
      points: [
        `Performance-Optimierung der LLM-Inferenz`,
        `Entwicklung von RAG- und agentenbasierten Features`,
        `Fine-Tuning und Evaluation von Sprachmodellen`,
        `Backend-Entwicklung, Task-Scheduling und Testing`,
      ],
    },
    en: {
      title: `Machine Learning Engineer`,
      org: `DenkBox GmbH, early-stage startup in Cyber Valley`,
      period: `Sep 2026 - present`,
      detail: `Privacy-first, on-premise LLM assistant for organizations handling sensitive data.`,
      points: [
        `Performance optimization of LLM inference`,
        `Development of RAG and agent-based features`,
        `Fine-tuning and evaluation of language models`,
        `Backend development, task scheduling and testing`,
      ],
    },
  },
  {
    id: `ibmi-assistant`,
    group: `experience`,
    de: {
      title: `Studentische Hilfskraft`,
      org: `Interfakultäres Institut für Biomedizinische Informatik (IBMI), Universität Tübingen`,
      period: `Aug. 2026 - heute`,
      mode: `Hybrid`,
      detail: `Tutor: Betreuung von Übungsgruppen und Programmierprojekten in C++.`,
    },
    en: {
      title: `Student Teaching Assistant`,
      org: `Institute for Bioinformatics and Medical Informatics (IBMI), University of Tübingen`,
      period: `Aug 2026 - present`,
      mode: `Hybrid`,
      detail: `Tutor supervising exercise groups and programming projects in C++.`,
    },
  },
  {
    id: `ti3-assistant`,
    group: `experience`,
    de: {
      title: `Studentische Hilfskraft`,
      org: `Lehrstuhl für Eingebettete Systeme, Universität Tübingen`,
      period: `2025 - 2026`,
      mode: `Vor Ort`,
      detail: `Tutor für "Technische Informatik 3: Mikrorechnerpraktikum".`,
      points: [`Betreuung der Studierenden im Labor`, `Bewertung der Laboraufgaben`, `Hardwarenahe Programmierung`],
    },
    en: {
      title: `Student Teaching Assistant`,
      org: `Chair of Embedded Systems, University of Tübingen`,
      period: `2025 - 2026`,
      mode: `On site`,
      detail: `Tutor for "Computer Engineering 3: Microcomputer Lab".`,
      points: [`Supervising students in the lab`, `Grading lab assignments`, `Low-level programming`],
    },
  },
  {
    id: `math-tutor`,
    group: `experience`,
    de: {
      title: `Mathematiktutor`,
      org: `Selbstständig`,
      period: `2022 - 2024`,
      detail: `Einzelnachhilfe für Schüler:innen der Klassen 9 bis 11 über zwei Jahre.`,
    },
    en: {
      title: `Mathematics Tutor`,
      org: `Self-employed`,
      period: `2022 - 2024`,
      detail: `Individual tutoring for pupils in grades 9 to 11 over two years.`,
    },
  },
  {
    id: `novatec`,
    group: `experience`,
    de: {
      title: `Praktikant Softwareentwicklung`,
      org: `Novatec Consulting GmbH`,
      period: `2022`,
      mode: `Vor Ort`,
      detail: `Praktische Softwareentwicklung mit Java, git, Maven, Docker und MySQL.`,
    },
    en: {
      title: `Software Development Intern`,
      org: `Novatec Consulting GmbH`,
      period: `2022`,
      mode: `On site`,
      detail: `Hands-on software engineering with Java, git, Maven, Docker and MySQL.`,
    },
  },
  {
    id: `tqs`,
    group: `engagement`,
    de: {
      title: `Mitgründer & Vereinsvorstand`,
      org: `Tübingen Quant Society e.V.`,
      period: `Juli 2026 - heute`,
      detail: `Mitgründung einer studentischen Initiative für Quant Finance und algorithmischen Trading.`,
      points: [`Konzept und Hochschulregistrierung`, `Website und Mitgliederverwaltung`],
    },
    en: {
      title: `Founding Partner & Executive Board Member`,
      org: `Tübingen Quant Society e.V.`,
      period: `Jul 2026 - present`,
      detail: `Co-founded a student initiative for quant finance and algorithmic trading.`,
      points: [`Concept and university registration`, `Website and member management`],
    },
  },
];
