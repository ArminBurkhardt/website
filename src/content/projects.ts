import type { Project } from './types';

/**
 * The file to edit when a project changes.
 * `links.repo: null` renders a "releasing soon" note instead of a link -
 * paste a URL and it becomes a link, nothing else needs to change.
 */
export const projects: readonly Project[] = [
  {
    id: `pit-twin`,
    year: `2026`,
    domain: `ml`,
    status: `prototype`,
    links: { repo: null, site: null },
    org: { name: `Since AI`, url: `https://sinceai.ai/`, logo: `sinceai` },
    de: {
      title: `Pit Twin`,
      tagline: `Spreng- und Routenplaner für den Tagebau.`,
      body: `Zu zweit entwickelten wir diesen Spreng- und Routenplaner für FORCIT beim SinceAI Hackathon 2026. Wir belegten Platz 2, und im Replay von 207 realen Sprengungen fuhren die Bohrgeräte 12-31 % weniger.`,
      stack: [`Gaussian Processes`, `Quantile Boosting`, `Discrete-Event Simulation`],
      pendingNote: `Das Repository dieses Hackathon-Prototyps ist nicht öffentlich.`,
    },
    en: {
      title: `Pit Twin`,
      tagline: `Blast and route planner for open-pit mines.`,
      body: `Two of us built this to plan blasts and rig routes for FORCIT at the SinceAI Hackathon 2026. We placed second, and rigs drove 12-31% less in a simulated replay of 207 real blasts.`,
      stack: [`Gaussian Processes`, `Quantile Boosting`, `Discrete-Event Simulation`],
      pendingNote: `The repository for this hackathon prototype is not public.`,
    },
  },
  {
    id: `tqs`,
    year: `2026`,
    domain: `quant`,
    status: `live`,
    links: { repo: null, site: `https://tuequant.de` },
    de: {
      title: `Tübingen Quant Society e.V.`,
      tagline: `Studentischer Verein für Quantitative Finance in Tübingen.`,
      body: `Diesen studentischen Verein für Quantitative Finance und algorithmischen Handel in Tübingen habe ich mitgegründet. Außerdem habe ich die zweisprachige Website mit dem Universitäts-Login mitentwickelt.`,
      stack: [`Next.js`, `TypeScript`, `SAML 2.0`],
    },
    en: {
      title: `Tübingen Quant Society e.V.`,
      tagline: `Student association for quantitative finance in Tübingen.`,
      body: `I co-founded this student association in Tübingen for quantitative finance and algorithmic trading. I also co-developed the bilingual website with its university login.`,
      stack: [`Next.js`, `TypeScript`, `SAML 2.0`],
    },
  },
  {
    id: `mike-t-ai-son`,
    year: `2026`,
    domain: `law`,
    status: `prototype`,
    links: { repo: `https://github.com/ArminBurkhardt/HackTheLaw`, site: null },
    de: {
      title: `HackTheLaw: mike t-AI-son`,
      tagline: `Trainer für juristische Verhandlungsführung mit KI-Gegenseite.`,
      body: `Das System entstand beim HackTheLaw Hackathon in Cambridge für Legora und trainiert Verhandlungen gegen eine KI, die erst nachgibt, wenn man es verdient. Ein eigenes Modul prüft zitierte Quellen auf Halluzinationen.`,
      stack: [`Google ADK`, `Neo4j GraphRAG`, `FastAPI`, `React`],
    },
    en: {
      title: `HackTheLaw: mike t-AI-son`,
      tagline: `Legal negotiation trainer with an AI opponent.`,
      body: `Built for Legora at the HackTheLaw Hackathon in Cambridge, this system trains legal negotiation against an AI opponent that only concedes when earned. A separate module checks cited sources for hallucinations.`,
      stack: [`Google ADK`, `Neo4j GraphRAG`, `FastAPI`, `React`],
    },
  },
  {
    id: `tiny-moe-llm`,
    year: `2025`,
    domain: `ml`,
    status: `wip`,
    links: { repo: null, site: null },
    de: {
      title: `Tiny Mixture-of-Experts LLM`,
      tagline: `Experimentelles Sprachmodell mit geloopter Mixture-of-Experts-Architektur.`,
      body: `Ich entwickle dieses Sprachmodell mit ~300M Parametern von Grund auf. Statt mehr Schichten läuft ein Mixture-of-Experts-Block dreimal durch und wählt bei jedem Durchgang neue Experten pro Token.`,
      stack: [`PyTorch`, `Transformer Engine`, `CUDA`, `MoE`],
      pendingNote: `Der Haupttrainingslauf wird vorbereitet und das Repository folgt danach.`,
    },
    en: {
      title: `Tiny Mixture-of-Experts LLM`,
      tagline: `Experimental looped mixture-of-experts language model.`,
      body: `I am building this language model with ~300M parameters from scratch. Instead of more layers, one mixture-of-experts block runs three times and picks new experts for every token on each pass.`,
      stack: [`PyTorch`, `Transformer Engine`, `CUDA`, `MoE`],
      pendingNote: `Preparing the main training run; the repository will be published afterwards.`,
    },
  },
  {
    id: `assist`,
    year: `2026`,
    domain: `access`,
    status: `live`,
    links: { repo: null, site: null },
    de: {
      title: `Assist`,
      tagline: `Sprachgesteuerter Android-Assistent für blinde und sehbeeinträchtigte Nutzer*innen.`,
      body: `In diesem universitären Teamprojekt entstand ein Android-Assistent für blinde und sehbeeinträchtigte Menschen, der vollständig per Sprache funktioniert. Ein Filter auf dem Smartphone maskiert private Daten, bevor etwas gesendet wird.`,
      stack: [`Kotlin`, `Jetpack Compose`, `LLM Tool-Use`, `RAG`],
      pendingNote: `Das Repository ist derzeit nicht öffentlich.`,
    },
    en: {
      title: `Assist`,
      tagline: `Android voice assistant for blind and visually impaired people.`,
      body: `This university team project is an Android assistant for blind and visually impaired people that runs entirely by voice. A filter on the phone masks private data before anything is sent.`,
      stack: [`Kotlin`, `Jetpack Compose`, `LLM Tool-Use`, `RAG`],
      pendingNote: `The repository is not public at the moment.`,
    },
  },
];
