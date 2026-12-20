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
    org: { name: `Since AI`, url: `https://sinceai.ai/`, logo: `sinceai` },
    de: {
      title: `Pit Twin`,
      tagline: `Ein Sprengplaner für den Tagebau, der in der FORCIT Challenge beim SinceAI Hackathon 2026 den 2. Platz belegte.`,
      body: `Diesen Sprengplaner habe ich im Zweierteam beim SinceAI Hackathon 2026 in Finnland (über 1.500 Teilnehmer*innen, 15 Unternehmens-Challenges) für die Challenge von FORCIT entwickelt; dort belegten wir den 2. Platz. Grundlage sind fünf Jahre Daten aus einem Tagebau mit 290.000 Bohrlöchern. Dabei kombiniert das System Gaußprozesse, Quantile Boosting und eine ereignisdiskrete Simulation der Flotte. Auf 207 realen Sprengungen senkt das die Fahrwege der Bohrgeräte um 12-31 % und spart 553-852 Gerätestunden pro Jahr.`,
      stack: [`Gaussian Processes`, `Quantile Boosting`, `Discrete-Event Simulation`],
      pendingNote: `Hackathon-Prototyp; das Repository ist nicht öffentlich.`,
    },
    en: {
      title: `Pit Twin`,
      tagline: `A blast planner for open-pit mining that placed 2nd in the FORCIT Challenge at the SinceAI Hackathon 2026.`,
      body: `I built this blast planner in a team of two at the SinceAI Hackathon 2026 in Finland (over 1,500 participants, 15 company challenges) for FORCIT's challenge; we placed second. It is based on five years of open-pit mine data covering 290,000 drill holes. The system combines Gaussian processes, quantile boosting and a discrete-event simulation of the fleet. On 207 real blasts, this cuts rig driving by 12-31% and saves 553-852 rig-hours per year.`,
      stack: [`Gaussian Processes`, `Quantile Boosting`, `Discrete-Event Simulation`],
      pendingNote: `Hackathon prototype; the repository is not public.`,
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
      tagline: `Studentische Initiative für Quantitative Finance und algorithmischen Handel in Tübingen.`,
      body: `Ich habe die Initiative in Tübingen mitgegründet, um Studierenden einen praktischen Zugang zu quantitativer Finanzwirtschaft zu bieten und Events zu organisieren. Zudem habe ich die zweisprachige Website mitentwickelt; sie basiert auf dem Next.js App Router, wird statisch ausgeliefert und bindet einen SAML-2.0-Service-Provider für das Login über die Universität ein.`,
      stack: [`Next.js`, `TypeScript`, `SAML 2.0`, `Vercel`],
    },
    en: {
      title: `Tübingen Quant Society e.V.`,
      tagline: `A student initiative for quantitative finance and algorithmic trading in Tübingen.`,
      body: `I co-founded the initiative in Tübingen to give students hands-on access to quantitative finance and organize events. I also co-developed the bilingual website; it uses the Next.js App Router, is served statically and integrates a SAML 2.0 service provider for university login.`,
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
      tagline: `Ein Multi-Agenten-System zum Training juristischer Verhandlungsführung.`,
      body: `Das System entstand beim HackTheLaw Hackathon an der University of Cambridge für Legoras Challenge "The Sparring Room". Statt einfach Antworten zu liefern, greifen mehrere Agenten die Argumentation der Nutzer*innen an und zwingen sie, ihre Position in der Verhandlung zu verteidigen; es dient also als juristisches Sparring statt als Recherche-Assistent. Zudem prüft ein eigenes Modul zitierte Quellen per semantischer Entropie auf Halluzinationen. Technisch laufen die Agenten mit Google ADK auf Vertex AI, während Neo4j GraphRAG den Wissensgraphen bereitstellt und das Deployment über Cloud Run erfolgt.`,
      stack: [`Google ADK`, `Vertex AI`, `Neo4j GraphRAG`, `Cloud Run`, `Claude`, `FastAPI`, `React`],
    },
    en: {
      title: `HackTheLaw: mike t-AI-son`,
      tagline: `A multi-agent system for training legal negotiation skills.`,
      body: `This system was built at the HackTheLaw Hackathon at the University of Cambridge for Legora's "The Sparring Room" challenge. Rather than just answering questions, several agents attack the user's reasoning and force them to defend their position in a negotiation; this makes it a legal sparring partner instead of a research assistant. A dedicated module also checks citations for hallucinations using semantic entropy. The agents run on Google ADK and Vertex AI, the knowledge graph uses Neo4j GraphRAG and the service is deployed on Cloud Run.`,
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
      tagline: `Eigenständiges Forschungsprojekt: ein Sprachmodell mit ~300M Parametern und geloopter Mixture-of-Experts-Architektur.`,
      body: `In diesem Projekt entwickle ich ein experimentelles Sprachmodell komplett von Grund auf. Es nutzt ein dense Gemma4-style Backbone, auf das ein einzelner MoE-Block folgt; dieser wird mehrfach durchlaufen (LoopLM-style) und routet die Tokens bei jedem Durchgang neu. Dabei teilen sich heterogene Experten (Self-Attention, Cross-Attention, Retrieval und MLP) einen gemeinsamen Router. Darüber hinaus nutze ich Multi-Token-Prediction als Zusatzziel und habe die Attention-Varianten (MHA, MQA, GQA) selbst implementiert. Training und Inferenz laufen auf meiner eigenen GPU, einschließlich Quantisierung und Training in FP8 und NVFP4.`,
      stack: [`PyTorch`, `Transformer Engine`, `CUDA`, `MoE`, `MTP`, `GQA`, `NVFP4`],
      pendingNote: `Aktuell im Training; das Repository wird veröffentlicht, sobald das Training abgeschlossen ist.`,
    },
    en: {
      title: `Tiny Mixture-of-Experts LLM`,
      tagline: `Independent research project: a ~300M-parameter language model with a looped mixture-of-experts architecture.`,
      body: `In this project, I am building an experimental language model from scratch. It uses a dense Gemma4-style backbone followed by a single MoE block; this block runs for several iterations (LoopLM-style) and reroutes tokens on every pass. Heterogeneous experts (self-attention, cross-attention, retrieval and MLP) share one router. I also use multi-token prediction as an auxiliary objective, and I implemented the attention variants (MHA, MQA, GQA) myself. Training and inference run on my own GPU, including quantization and training in FP8 and NVFP4.`,
      stack: [`PyTorch`, `Transformer Engine`, `CUDA`, `MoE`, `MTP`, `GQA`, `NVFP4`],
      pendingNote: `Currently training; the repository will go public once the run finishes.`,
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
      tagline: `Ein sprachgesteuerter Android-Assistent für blinde und sehbeeinträchtigte Nutzer*innen.`,
      body: `Alles, was sonst einen Blick auf den Bildschirm erfordert (wie Wetter, Navigation, Kalender, Nachrichten, Wecker, Geräteeinstellungen oder die Kamera zur Beschreibung der Umgebung), läuft über ein Voice to Voice Interface. Ein wahlweise lokales LLM entscheidet, welches der On-Device-Tools es aufruft, und handelt stellvertretend; die Antworten sind auf deutsche Sprachausgabe und die Zielgruppe zugeschnitten. Zudem merkt sich ein RAG-Gedächtnis mit Vektoren in SQLite den Kontext, während ein On-Device-Privacy-Filter entscheidet, was das Gerät verlässt. Die App wurde mit Kotlin und Jetpack Compose entwickelt und ist vollständig ohne Bildschirm bedienbar.`,
      stack: [`Android`, `Kotlin`, `Jetpack Compose`, `LLM Tool-Use`, `TTS`, `ASR`, `RAG`, `SQLite`],
      pendingNote: `Universitäres Teamprojekt; das Repository ist derzeit nicht öffentlich.`,
    },
    en: {
      title: `Assist`,
      tagline: `A voice-first Android assistant for blind and visually impaired users.`,
      body: `Everything that would normally need a glance at the screen (like weather, directions, calendar, messages, alarms, device settings or the camera to describe your surroundings) runs through a Voice to Voice Interface. An optionally local LLM decides which on-device tools to call and acts on the user's behalf; replies are tailored to German text-to-speech and the target audience. A RAG memory with vectors in SQLite also keeps context, while an on-device privacy filter decides what leaves the phone. The app is built with Kotlin and Jetpack Compose and is fully usable without the screen.`,
      stack: [`Android`, `Kotlin`, `Jetpack Compose`, `LLM Tool-Use`, `TTS`, `ASR`, `RAG`, `SQLite`],
      pendingNote: `University team project; the repository is not public at the moment.`,
    },
  },
];
