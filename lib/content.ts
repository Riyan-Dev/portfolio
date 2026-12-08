// Single source of truth for portfolio content.
// Edit this file to update experience, projects, and skills.

export const profile = {
  name: "Muhammad Riyan",
  title: "AI Full Stack Engineer",
  tagline: "I design and ship production AI systems end to end.",
  location: "Islamabad, Pakistan",
  email: "riyan20riyan@icloud.com",
  phone: "+92 323 5890386",
  github: "https://github.com/Riyan-Dev",
  linkedin: "https://www.linkedin.com/in/muhammad-riyan-aslam-7b2340188",
  calendly: "https://calendly.com/riyan20riyan/quickchat",
  cv: "/cv.pdf",
  summary: [
    "I architect and build AI platforms that run in production: LLM gateways, retrieval and Text-to-SQL pipelines, real-time computer-vision streaming, and the data and evaluation tooling that sits behind the models.",
    "At VisionRD I lead the Enterprise AI platform and a team of six engineers. Before that I rebuilt the software stack of Factory Copilot, a wearable-camera inspection system, and built the annotation and evaluation platform used to train its models.",
    "I care about systems that stay cheap and predictable at scale: provider-agnostic gateways, hybrid caching, bounded queues, and observability from day one.",
  ],
  education: {
    school: "FAST NUCES, Islamabad",
    degree: "Bachelor of Computer Science",
    period: "2021 - 2025",
    honors: "3.94 CGPA, Summa Cum Laude, Agha Hasan Abedi Gold Medal, 6x Gold Medalist, 5x Rector's List, 3x Dean's List",
  },
}

export type Experience = {
  id: string
  company: string
  role: string
  period: string
  location: string
  type: string
  logo: string
  summary: string
  highlights: string[]
  skills: string[]
}

export const experience: Experience[] = [
  {
    id: "visionrd-lead",
    company: "VisionRD",
    role: "Lead Product Engineer",
    period: "Mar 2026 - Present",
    location: "Islamabad, Pakistan",
    type: "Full-time",
    logo: "/visionrd.jpeg",
    summary:
      "Promoted to lead VisionRD's Enterprise AI platform. Own architecture, technical direction, delivery pipelines, and code quality for a team of six engineers.",
    highlights: [
      "Architected from first commit a multi-tenant Enterprise AI platform that lets companies chat with their documents, databases, and social channels in natural language: eight microservices behind Kong on Postgres/TimescaleDB, Redis, ChromaDB, MinIO, and Celery.",
      "Designed a provider-agnostic LLM Gateway (Anthropic, OpenAI, Gemini, xAI, Ollama) with streaming, per-tenant cost tracking, budget enforcement, category to adapter to tenant routing with fallbacks, and hot-reload config via Redis pub/sub.",
      "Cut per-query LLM cost roughly 10x by making the query agent tool-aware and designing a hybrid SQL cache (semantic embedding + token + AST similarity) that skips generation on repeat intents.",
      "Designed the RAG + Text-to-SQL chat pipeline, the ingestion and LLM-enrichment engine, a Saved Query Library with scheduled email insights, and a Social Media Intelligence layer (YouTube, Google Reviews, WhatsApp MCP tools).",
      "Own CI/CD, per-client production deployments, RBAC and multi-tenant security; refactored team and AI-assisted output, removing 10k to 15k lines of redundant code.",
    ],
    skills: ["LLM Architecture", "RAG", "Text-to-SQL", "MCP", "FastAPI", "PostgreSQL", "Redis", "Kong", "Technical Leadership"],
  },
  {
    id: "visionrd-ai",
    company: "VisionRD",
    role: "AI Software Engineer",
    period: "Jun 2025 - Feb 2026",
    location: "Islamabad, Pakistan",
    type: "Full-time",
    logo: "/visionrd.jpeg",
    summary:
      "Built the software side of VisionRD's computer-vision products end to end: real-time wearable streaming, GPU inference, and the annotation and evaluation tooling behind the models.",
    highlights: [
      "Factory Copilot: rebuilt the full stack (NestJS + Prisma + Postgres + Redis backend, Vue 3/TypeScript frontend) and architected a multi-process streaming pipeline that scaled from 1 to 100 concurrent wearable cameras.",
      "Eliminated edge FPS drops after benchmarking UDP, MJPEG/TCP, and H.264; shipped rpicam-vid to mbuffer to ffmpeg (stream-copy) over TCP/MPEG-TS for stable, loss-free frames.",
      "Built a batched GPU inference server (FastAPI + WebSocket, YAML model registry, strategy pattern, 3 to 4x GPU utilization) to evaluate multiple models in production, with Prometheus/Grafana observability.",
      "VRT Annotation Tool: built solo an AI-assisted video annotation and data-management platform with model pre-annotation, evaluation jobs, custom weighted metrics, and comparative dashboards.",
    ],
    skills: ["Computer Vision", "Real-Time Streaming", "NestJS", "Vue.js", "Python Multiprocessing", "ffmpeg", "Raspberry Pi", "MongoDB"],
  },
  {
    id: "cowlar",
    company: "Cowlar Design Studios",
    role: "Full Stack Apprentice",
    period: "Feb 2025 - Jun 2025",
    location: "Islamabad, Pakistan",
    type: "Apprenticeship",
    logo: "/cowlar.png",
    summary: "Full-stack feature work on a Node.js and Vue.js product with a focus on database performance.",
    highlights: [
      "Optimized MongoDB aggregation pipelines, cutting query execution time from 10s to 1.4s.",
      "Containerized services with Docker for consistent local and staging environments.",
    ],
    skills: ["Node.js", "Vue.js", "MongoDB", "Docker", "Fabric.js"],
  },
  {
    id: "techquest",
    company: "Tech Quest",
    role: "AI and Automation Intern",
    period: "Jun 2024 - Aug 2024",
    location: "Remote",
    type: "Internship",
    logo: "/quest.jpeg",
    summary: "Backend and automation work integrating LLMs into production services.",
    highlights: [
      "Built secure FastAPI services and integrated LLMs into production backends within four weeks.",
      "Set up GitHub Actions CI/CD with deployment to DigitalOcean App Platform.",
    ],
    skills: ["FastAPI", "LLM", "CI/CD", "GitHub Actions", "DigitalOcean"],
  },
  {
    id: "lancers",
    company: "Lancers",
    role: "Full Stack App Developer",
    period: "Apr 2024 - Jul 2024",
    location: "Islamabad, Pakistan",
    type: "Contract",
    logo: "/lancers.jpeg",
    summary: "Cross-platform mobile app with AI-backed matchmaking.",
    highlights: [
      "Built a Flutter app on a three-tier architecture with AI matchmaking models served via Flask.",
    ],
    skills: ["Flutter", "Node.js", "Flask", "AI Integration"],
  },
]

export type Project = {
  id: string
  title: string
  subtitle: string
  period: string
  role: string
  organization?: string
  description: string
  overview: string
  highlights: string[]
  stack: string[]
  tags: string[]
  links?: { label: string; href: string }[]
  featured?: boolean
}

export const projects: Project[] = [
  {
    id: "enterprise-ai",
    title: "Enterprise AI Platform",
    subtitle: "Multi-tenant LLM platform for chatting with documents, databases, and social channels",
    period: "Apr 2026 - Present",
    role: "Lead architect and top contributor",
    organization: "VisionRD",
    description:
      "Multi-tenant platform that lets companies query their documents, structured databases, and social channels in natural language, backed by a provider-agnostic LLM gateway.",
    overview:
      "I designed the platform from the first commit and lead the team that builds it. Eight microservices (auth, tenant, LLM gateway, ingestion, RAG chat, structured-data MCP server, query library, social-media MCP server) sit behind a Kong gateway on Postgres/TimescaleDB, Redis, ChromaDB, MinIO, and Celery, containerized for local and multi-client production.",
    highlights: [
      "Provider-agnostic LLM Gateway: one API across Anthropic, OpenAI, Gemini, xAI, and Ollama with streaming, per-tenant cost and token tracking, budget enforcement, category to adapter to tenant routing with fallback chains, and hot-reload config via Redis pub/sub.",
      "Roughly 10x reduction in per-query LLM cost: a tool-aware query agent that makes fewer, smarter calls, plus a hybrid SQL cache (semantic embedding + token + AST similarity via sqlglot, with criteria-JSON matching on the natural-language side) that skips SQL generation on repeat intents.",
      "RAG + Text-to-SQL chat pipeline with WebSocket streaming, thinking mode, clarification flow, chart generation, citation tracking, and an industry-aware enum/brand registry serving automotive, hospitality, and other verticals.",
      "Ingestion and enrichment engine: chunked uploads, CSV/SQLite to MSSQL import, schema introspection, LLM metadata enrichment on Celery workers with scheduling and orphaned-job recovery.",
      "Saved Query Library: auto-documented queries, pgvector semantic cache, scheduled runs, and email digests with charts.",
      "Social Media Intelligence layer: MCP tools for YouTube, Google Reviews, and WhatsApp with industry-specific enrichment, severity breakdowns, and issue-evidence extraction.",
      "Multi-tenancy, RBAC, MFA/JWT auth, encrypted secrets, CI/CD, and codebase quality (removed 10k to 15k lines of redundant code).",
    ],
    stack: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "TimescaleDB", "pgvector", "Redis", "ChromaDB", "MinIO", "Celery", "Kong", "Docker", "GitHub Actions"],
    tags: ["LLM", "RAG", "Text-to-SQL", "MCP", "Microservices", "Multi-tenant"],
    featured: true,
  },
  {
    id: "factory-copilot",
    title: "Factory Copilot",
    subtitle: "Real-time wearable-camera inspection platform",
    period: "Jun 2025 - Mar 2026",
    role: "Sole software engineer (backend, frontend, streaming, inference)",
    organization: "VisionRD",
    description:
      "Wearable-camera system that evaluates factory workers' task execution against expert baselines in real time, from Raspberry Pi edge devices to GPU inference.",
    overview:
      "I replaced the original Flask prototype with a NestJS + Prisma + Postgres + Redis backend and a Vue 3/TypeScript frontend, then designed the streaming and inference layers that let the system grow from one wearable to a hundred.",
    highlights: [
      "Hand-architected the streaming pipeline with raw multiprocessing and threading: StreamManager to one process per wearable to Streamer/Sender threads to Inspection and DataCollector subprocesses, with bounded queues, drop-on-full backpressure, health and heartbeat monitors, and graceful restart.",
      "Scaled from 1 to 100 concurrent wearables: UDP auto-discovery, per-device TCP ingest, Redis pub/sub fan-out, and Socket.IO rooms that start a stream only when someone is watching.",
      "Fixed edge FPS drops after benchmarking UDP, MJPEG/TCP, and H.264: shipped rpicam-vid to mbuffer to ffmpeg (stream-copy, no re-encode) over TCP/MPEG-TS so network backpressure never stalls capture.",
      "Built a batched GPU inference server: FastAPI + WebSocket, YAML model registry, strategy pattern for pluggable model types, intelligent batching for 3 to 4x GPU utilization, hot-swappable models for A/B evaluation.",
      "Prometheus + Grafana observability (per-wearable FPS, inference latency, GPU/VRAM, device count), heartbeat watchdog, Dockerized deploy with CI.",
      "Multi-tenant backend with JWT/Argon2 auth, workstation, role, and process configuration, session analytics, and i18n with RTL support.",
    ],
    stack: ["NestJS", "Prisma", "PostgreSQL", "Redis", "Socket.IO", "Vue 3", "TypeScript", "Python", "FastAPI", "ffmpeg", "Raspberry Pi", "Prometheus", "Grafana", "Docker"],
    tags: ["Computer Vision", "Real-time Streaming", "Edge", "GPU Inference", "NestJS", "Vue"],
    featured: true,
  },
  {
    id: "vrt-annotation-tool",
    title: "VRT Annotation Tool",
    subtitle: "Video annotation, data management, and model evaluation platform",
    period: "Oct 2025 - Apr 2026",
    role: "Sole engineer",
    organization: "VisionRD",
    description:
      "AI-assisted video annotation and data-management platform that powers training and evaluation for Factory Copilot models.",
    overview:
      "Built solo: an Express + MongoDB backend and a Vue 3/TypeScript frontend of roughly 20k lines, Dockerized, with Swagger docs, JWT auth, and a role-based annotator/validator workflow.",
    highlights: [
      "Annotation pipeline: campaigns to videos to segment-level tasks to per-frame classes, tags, attributes, bounding boxes, keypoints, and range annotation, with a keyboard-driven frame-accurate tool, timeline, overlay, and progress tracking.",
      "AI-assisted annotation: integrated the inference server so models pre-annotate frames in batches; annotators correct instead of starting from zero, and every annotation is tagged by model version for provenance.",
      "Model evaluation: evaluation jobs compare model output against ground truth per task and campaign, with custom weighted metrics, label aliasing, per-class breakdowns, confusion matrices, error timelines, and comparative dashboards.",
      "Data operations: video upload and trim, bulk annotation export for training, importable campaigns, statistics, nightly Mongo backups via cron, and Slack alerts on disk usage.",
    ],
    stack: ["Node.js", "Express", "MongoDB", "Mongoose", "Vue 3", "TypeScript", "Docker", "Swagger"],
    tags: ["Annotation", "Data Management", "Model Evaluation", "Vue", "MongoDB"],
    featured: true,
  },
  {
    id: "scholarchain",
    title: "ScholarChain",
    subtitle: "Blockchain lending platform with an NLP-powered RAG assistant",
    period: "2024 - 2025",
    role: "Final year project",
    organization: "FAST NUCES",
    description:
      "Blockchain-based lending platform using smart contracts and an immutable ledger, with a RAG assistant for automated customer support.",
    overview:
      "Designed on an MVC architecture with MongoDB and a vector database, smart contracts written in Solidity, and Web3 tooling (Truffle, Ganache) for local chains and testing.",
    highlights: [
      "Smart-contract lending flow with an immutable on-chain ledger.",
      "NLP-powered RAG system answering customer questions from platform documentation.",
      "MVC backend on MongoDB with a vector store for retrieval.",
    ],
    stack: ["Solidity", "Web3", "Truffle", "Ganache", "Node.js", "MongoDB", "Vector DB", "RAG"],
    tags: ["Blockchain", "Smart Contracts", "RAG", "Web3"],
  },
  {
    id: "vocal-aid",
    title: "Vocal Aid",
    subtitle: "Speech-accuracy feedback for the deaf community",
    period: "2023 - 2024",
    role: "Mobile and ML developer",
    description:
      "Flutter app that gives real-time feedback on speech accuracy using an on-device TensorFlow model, built for the deaf community.",
    overview:
      "Cross-platform Flutter client with Firebase for auth and data, and an on-device TensorFlow model for speech recognition and scoring.",
    highlights: [
      "Real-time speech-to-text with accuracy scoring on device.",
      "Firebase-backed user progress and session history.",
    ],
    stack: ["Flutter", "Dart", "Firebase", "TensorFlow"],
    tags: ["Flutter", "TensorFlow", "Speech Recognition", "Accessibility"],
  },
]

export const expertise = [
  {
    id: "llm",
    title: "LLM Platforms",
    description:
      "Provider-agnostic gateways, RAG and Text-to-SQL pipelines, MCP tool servers, hybrid caching, and per-tenant cost control.",
  },
  {
    id: "cv",
    title: "Computer Vision and Streaming",
    description:
      "Edge-to-cloud video pipelines, multi-process stream management, ffmpeg and TCP delivery, batched GPU inference.",
  },
  {
    id: "fullstack",
    title: "Full Stack Engineering",
    description:
      "FastAPI, NestJS, and Express backends; Vue 3 and React frontends; WebSocket and Socket.IO real-time interfaces.",
  },
  {
    id: "data",
    title: "Data and Infrastructure",
    description:
      "PostgreSQL/TimescaleDB, pgvector, Redis, MongoDB, ChromaDB, MinIO, Celery workers, Kong, Docker, CI/CD.",
  },
  {
    id: "mlops",
    title: "ML Tooling and Evaluation",
    description:
      "Annotation platforms, model registries, evaluation jobs with custom metrics, and Prometheus/Grafana observability.",
  },
  {
    id: "leadership",
    title: "Technical Leadership",
    description:
      "Architecture ownership, layered service conventions, code review and refactoring, and delivery pipelines for a multi-engineer team.",
  },
]

export const skills: Record<string, string[]> = {
  Languages: ["Python", "TypeScript", "JavaScript", "SQL", "C++", "Go"],
  "AI and LLM": ["RAG", "Text-to-SQL", "MCP", "Prompt Engineering", "Semantic Caching", "LLM Cost Optimization", "PyTorch", "OpenCV", "LangChain"],
  "LLM Providers": ["Anthropic", "OpenAI", "Gemini", "xAI", "Ollama"],
  "Backend and Frontend": ["FastAPI", "NestJS", "Node.js", "Express", "SQLAlchemy", "Prisma", "Celery", "Socket.IO", "Vue 3", "React", "Next.js"],
  "Data and Infrastructure": ["PostgreSQL", "TimescaleDB", "pgvector", "MongoDB", "Redis", "ChromaDB", "MinIO", "Docker", "Kong", "GitHub Actions", "Prometheus", "Grafana"],
  "Streaming and Edge": ["ffmpeg", "rpicam", "TCP/UDP/MPEG-TS", "Python multiprocessing", "Raspberry Pi"],
}

// ---------------------------------------------------------------------------
// v2 additions: data the Latent Space design needs on top of the content above.
// ---------------------------------------------------------------------------

export type ClusterId = "llm" | "cv" | "fullstack" | "data" | "mlops" | "leadership"

/**
 * Real numbers only. Shown one at a time while the page descends from the clusters
 * into the orb (components/site/ProofDescent.tsx); a static grid without WebGL.
 * `motion` picks each number's animation; `from` / `to` / `decimals` drive its counter.
 */
export type ProofMotion = "zoom" | "streams" | "rise" | "countdown" | "team"
export const proof: { value: string; label: string; motion: ProofMotion; from?: number; to?: number; decimals?: number }[] = [
  { value: "~10×", label: "lower per-query LLM cost", motion: "zoom", from: 1, to: 10 },
  { value: "1 → 100", label: "concurrent wearable streams", motion: "streams", from: 1, to: 100 },
  { value: "3–4×", label: "GPU utilisation from batched inference", motion: "rise" },
  { value: "10s → 1.4s", label: "MongoDB aggregation time", motion: "countdown", from: 10, to: 1.4, decimals: 1 },
  { value: "6", label: "engineers led on the Enterprise AI platform", motion: "team", from: 0, to: 6 },
]

export type ProjectShape = "ring" | "tiles" | "film" | "blocks" | "wave"

/** Per-project design data: home cluster, cloud shape and signature scene. */
export const projectMeta: Record<
  string,
  { cluster: ClusterId; shape: ProjectShape; scene: string; sceneTitle: string; proves: string }
> = {
  "enterprise-ai": {
    cluster: "llm",
    shape: "ring",
    sceneTitle: "The route",
    scene:
      "A question enters the gateway ring and routes category, adapter, tenant to one of five providers. Switch a provider off and the fallback chain takes over. Ask again: a cache hit skips generation and a live cost counter drops.",
    proves: "Gateway design, fallbacks, the ~10x cost cut.",
  },
  "factory-copilot": {
    cluster: "cv",
    shape: "tiles",
    sceneTitle: "100 cameras",
    scene:
      "A wall of 100 tiles. A stream starts only for the tiles you look at. Push the camera slider from 1 to 100; a full queue drops frames visibly instead of stalling.",
    proves: "Streaming architecture, backpressure, scale.",
  },
  "vrt-annotation-tool": {
    cluster: "mlops",
    shape: "film",
    sceneTitle: "Fix one box",
    scene:
      "Scrub a video timeline; the model's pre-annotations appear as boxes. Drag one to correct it and the evaluation panel's confusion matrix updates.",
    proves: "Annotation UX, model in the loop, evaluation metrics.",
  },
  scholarchain: {
    cluster: "fullstack",
    shape: "blocks",
    sceneTitle: "Chain",
    scene:
      "Points snap into blocks. A loan request passes through the smart contract and appends a block; then ask the RAG assistant a policy question.",
    proves: "Smart contracts plus retrieval.",
  },
  "vocal-aid": {
    cluster: "fullstack",
    shape: "wave",
    sceneTitle: "Say it",
    scene:
      "Optional microphone: your voice becomes a particle ribbon and gets an accuracy score. With the mic off, a sample clip plays instead.",
    proves: "On-device ML, accessibility focus.",
  },
}

/** Which cluster each role belongs to (used by Ask retrieval). */
export const experienceCluster: Record<string, ClusterId> = {
  "visionrd-lead": "leadership",
  "visionrd-ai": "cv",
  cowlar: "data",
  techquest: "llm",
  lancers: "fullstack",
}

/** Versions of this site. v1 is archived as static files in public/v1 (see design/V1-ARCHIVE.md). */
export const siteVersions = [
  { version: "v2", name: "Latent Space", period: "Dec 2026 – present", href: "/" },
  { version: "v1", name: "First portfolio", period: "Jul 2025 – Dec 2026", href: "/v1/" },
] as const


// ---------------------------------------------------------------------------
// /about: a dedicated page. Copy here is a DRAFT to rewrite in your own words;
// every soft skill points at something already true elsewhere in this file.
// ---------------------------------------------------------------------------
export const aboutPage = {
  photo: "/about/riyan-portrait.webp",
  // Revealed over the head by the pointer's fluid; helmet-glow holds its neon linings (r) and their halo (g).
  helmet: "/about/helmet.webp",
  helmetGlow: "/about/helmet-glow.webp",
  role: "Full Stack AI Engineer",
  /** The two giant rows that slide behind the portrait as it shrinks into a card. */
  marquee: ["Full Stack AI Engineer", "I build AI systems that hold up in production"],
  now: { label: "Now", line: "Lead Product Engineer", place: "VisionRD" },
  message: "Message from Riyan",
  /** Soft skills as word pairs (serif word over sans word), each with its evidence. */
  // visual: the small animated drawing on each card (components/about/SkillVisual.tsx).
  softSkills: [
    { verb: "Leading", noun: "Teams", proof: "Leads a team of six engineers on VisionRD's Enterprise AI platform.", visual: "team" },
    { verb: "Owning", noun: "Architecture", proof: "Owns the platform's architecture, service conventions and delivery pipeline.", visual: "architecture" },
    { verb: "Shipping", noun: "End to end", proof: "Sole engineer on Factory Copilot: backend, frontend, streaming and inference.", visual: "pipeline" },
    { verb: "Spending", noun: "Wisely", proof: "Cut per-query LLM cost by about 10× with gateways and hybrid caching.", visual: "cost" },
    { verb: "Reviewing", noun: "Code", proof: "Code review and refactoring as everyday practice for a multi-engineer team.", visual: "review" },
    { verb: "Learning", noun: "Relentlessly", proof: "Graduated Summa Cum Laude with a 3.94 CGPA and six gold medals.", visual: "medals" },
  ],
}
