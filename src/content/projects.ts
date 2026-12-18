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
    status: `live`,
    links: { repo: null, site: null },
    de: {
      title: `Pit Twin`,
      tagline: `Sprengplaner für den Tagebau - 2. Platz, FORCIT Challenge, SinceAI Hackathon 2026.`,
      body: `Gebaut im Zweierteam beim SinceAI Hackathon 2026 in Finnland (über 1.500 Teilnehmende, 15 Unternehmens-Challenges) für die Challenge von FORCIT, dort mit dem 2. Platz ausgezeichnet. Ein Sprengplaner auf Basis von fünf Jahren Daten aus einem Tagebau mit 290.000 Bohrlöchern, der Gaußprozesse, Quantile Boosting und eine ereignisdiskrete Simulation der Flotte kombiniert. Auf 207 realen Sprengungen: 12-31 % weniger Fahrwege der Bohrgeräte und 553-852 eingesparte Gerätestunden pro Jahr.`,
      stack: [`Gaussian Processes`, `Quantile Boosting`, `Discrete-Event Simulation`],
      pendingNote: `Hackathon-Prototyp - das Repository ist nicht öffentlich.`,
    },
    en: {
      title: `Pit Twin`,
      tagline: `A blast planner for open-pit mining - 2nd place, FORCIT Challenge, SinceAI Hackathon 2026.`,
      body: `Built as a team of two at the SinceAI Hackathon 2026 in Finland (over 1,500 participants, 15 company challenges) for FORCIT's challenge, where it placed second. A blast planner built on five years of open-pit mine data covering 290k drill holes, combining Gaussian processes, quantile boosting and a discrete-event simulation of the fleet. On 207 real blasts: 12-31% less rig driving and 553-852 rig-hours saved per year.`,
      stack: [`Gaussian Processes`, `Quantile Boosting`, `Discrete-Event Simulation`],
      pendingNote: `Hackathon prototype - the repository is not public.`,
    },
  },
  {
    id: `tqs`,
    year: `2026`,
    domain: `quant`,
    status: `live`,
    links: { repo: null, site: `https://tuequant.de` },
    de: {
      title: `Tübingen Quant Society`,
      tagline: `Studentische Initiative für Quantitative Finance und algorithmischen Handel.`,
      body: `Mitgegründet in Tübingen, um Studierenden praktischen Zugang zu quantitativer Finanzwirtschaft zu geben und Events zu organisieren. Für die Initiative habe ich die zweisprachige Website mitentwickelt: Next.js App Router, statisch ausgeliefert, mit einem SAML-2.0-Service-Provider für das Login über die Universität.`,
      stack: [`Next.js`, `TypeScript`, `SAML 2.0`, `Vercel`],
    },
    en: {
      title: `Tübingen Quant Society`,
      tagline: `Student initiative for quantitative finance and algorithmic trading.`,
      body: `Co-founded in Tübingen to give students hands-on access to quantitative finance and organize events. For the initiative I co-developed the bilingual website: Next.js App Router, statically served, with a SAML 2.0 service provider for university login.`,
      stack: [`Next.js`, `TypeScript`, `SAML 2.0`, `Vercel`],
    },
  },
  {
    id: `mike-t-ai-son`,
    year: `2026`,
    domain: `law`,
    status: `live`,
    links: { repo: `https://github.com/ArminBurkhardt/HackTheLaw`, site: null },
    de: {
      title: `HackTheLaw: mike t-AI-son`,
      tagline: `Multi-Agenten-System zum Training juristischer Verhandlungsführung.`,
      body: `Gebaut beim HackTheLaw Hackathon an der University of Cambridge für Legoras Challenge "The Sparring Room". Statt Antworten zu liefern, greifen mehrere Agenten die Argumentation der Nutzer:innen an und zwingen sie, ihre Position in der Verhandlung zu verteidigen - juristisches Sparring statt Recherche-Assistent. Ein eigenes Modul prüft zitierte Quellen per semantischer Entropie auf Halluzinationen. Agenten mit Google ADK auf Vertex AI, Wissensgraph mit Neo4j GraphRAG, Deployment auf Cloud Run.`,
      stack: [`Google ADK`, `Vertex AI`, `Neo4j GraphRAG`, `Cloud Run`, `Claude`, `FastAPI`, `React`],
    },
    en: {
      title: `HackTheLaw: mike t-AI-son`,
      tagline: `A multi-agent system for training legal negotiation skills.`,
      body: `Built at the HackTheLaw Hackathon at the University of Cambridge for Legora's "The Sparring Room" challenge. Rather than answering questions, several agents attack the user's reasoning and force them to defend their position in a negotiation - legal sparring instead of a research assistant. A dedicated module checks citations for hallucinations via semantic entropy. Agents on Google ADK and Vertex AI, a Neo4j GraphRAG knowledge graph, deployed on Cloud Run.`,
      stack: [`Google ADK`, `Vertex AI`, `Neo4j GraphRAG`, `Cloud Run`, `Claude`, `FastAPI`, `React`],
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
      tagline: `Eigenständiges Forschungsprojekt: Sprachmodell mit ~300M Parametern und geloopter Mixture-of-Experts-Architektur.`,
      body: `Ein experimentelles LLM mit dense Gemma4-style Backbone. Danach wird ein einziger MoE-Block mehrfach durchlaufen (LoopLM-style) und routet die Tokens bei jedem Durchgang neu. Heterogene Experten - Self-Attention, Cross-Attention, Retrieval und MLP - teilen sich einen Router. Multi-Token-Prediction als Zusatzziel, dazu selbst implementierte Attention-Varianten (MHA, MQA, GQA). Komplett von Grund auf implementiert; Training und Inferenz auf eigener GPU, inklusive Quantisierung und Training in FP8 und NVFP4.`,
      stack: [`PyTorch`, `Transformer Engine`, `CUDA`, `MoE`, `MTP`, `GQA`, `NVFP4`],
      pendingNote: `Aktuell im Training - das Repository wird veröffentlicht, sobald das Training durch ist.`,
    },
    en: {
      title: `Tiny Mixture-of-Experts LLM`,
      tagline: `Independent research project: a ~300M-parameter language model with a looped mixture-of-experts architecture.`,
      body: `An experimental model on a dense Gemma4-style backbone: a single MoE block is applied for several iterations (LoopLM-style), rerouting tokens on every pass. Heterogeneous experts - self-attention, cross-attention, retrieval and MLP - share one router. Multi-token prediction as an auxiliary objective, alongside re-implemented attention variants (MHA, MQA, GQA). Implemented from scratch; training and inference on my own GPU, including quantization and training in FP8 and NVFP4.`,
      stack: [`PyTorch`, `Transformer Engine`, `CUDA`, `MoE`, `MTP`, `GQA`, `NVFP4`],
      pendingNote: `Currently training - the repository goes public once the run completes.`,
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
      tagline: `Sprachgesteuerter Android-Assistent für blinde und sehbeeinträchtigte Nutzer:innen.`,
      body: `Alles, was sonst einen Blick auf den Bildschirm braucht - Wetter, Navigation, Kalender, Nachrichten, Wecker, Geräteeinstellungen, die Kamera als Beschreibung der Umgebung - läuft über ein Voice to Voice Interface. Ein (wahlweise lokales) LLM entscheidet, welches der On-Device-Tools es aufruft und handelt stellvertretend; die Antworten sind auf deutsche Sprachausgabe und die Zielgruppe zugeschnitten. Ein RAG-Gedächtnis mit Vektoren in SQLite merkt sich Kontext, ein On-Device-Privacy-Filter entscheidet, was das Gerät verlässt. Gebaut mit Kotlin und Jetpack Compose, vollständig ohne Bildschirm bedienbar.`,
      stack: [`Android`, `Kotlin`, `Jetpack Compose`, `LLM Tool-Use`, `TTS`, `ASR`, `RAG`, `SQLite`],
      pendingNote: `Universitäres Teamprojekt - das Repository ist derzeit nicht öffentlich.`,
    },
    en: {
      title: `Assist`,
      tagline: `A voice-first Android assistant for blind and visually impaired users.`,
      body: `Everything that would normally need a glance at the screen - weather, directions, calendar, messages, alarms, device settings, the camera as a description of your surroundings - happens through a Voice to Voice Interface. An LLM (optionally local) decides which of the on-device tools to call and acts on the user's behalf; replies are shaped for German text-to-speech and tailored to the target audience. A RAG memory with vectors in SQLite keeps context, and an on-device privacy filter decides what leaves the phone. Built in Kotlin and Jetpack Compose, fully usable without the screen.`,
      stack: [`Android`, `Kotlin`, `Jetpack Compose`, `LLM Tool-Use`, `TTS`, `ASR`, `RAG`, `SQLite`],
      pendingNote: `University team project - the repository is not public at the moment.`,
    },
  },
];
