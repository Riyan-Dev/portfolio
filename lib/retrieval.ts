/**
 * Ask-my-work retrieval, v1: BM25 over chunks of the portfolio content,
 * entirely in the browser. No model calls, no server, nothing to abuse.
 *
 * Phase 2 (see design/PROMPTS.md) swaps the scorer for embeddings computed at
 * build time plus a query embedding from an edge function, and adds streamed
 * answers through the LLM gateway. Keep the `search()` signature stable so the
 * UI does not change when the scorer does.
 */
import {
  experience,
  experienceCluster,
  expertise,
  projectMeta,
  projects,
  type ClusterId,
} from "./content"

export type HitKind = "project" | "role" | "area" | "archive"

export type Hit = {
  key: string
  kind: HitKind
  title: string
  /** The single line of content that best matches the query. */
  evidence: string
  href: string
  /** Cluster to focus in the point cloud; null for the v1 archive. */
  cluster: ClusterId | null
  /** 0..1, monotonic in the BM25 score. Not a cosine similarity. */
  relevance: number
}

type Chunk = {
  key: string
  kind: HitKind
  title: string
  href: string
  cluster: ClusterId | null
  text: string
  tokens: string[]
  boost: number
}

const STOP = new Set(
  "a an and are as at be been but by can could did do does for from had has have he him his how i in into is it its me my of on or our so than that the their them then there these they this to too us was we were what when where which who why will with would you your about any some ever done built build make made work worked".split(
    " ",
  ),
)

// Hand-made query expansion: cheap, transparent, and good enough for ~60 chunks.
const SYNONYMS: Record<string, string[]> = {
  video: ["stream", "camera", "wearable", "vision", "frame", "ffmpeg"],
  camera: ["wearable", "vision", "stream", "video"],
  realtime: ["stream", "websocket", "socket"],
  live: ["stream", "realtime", "websocket"],
  sql: ["query", "database", "postgresql", "text"],
  cost: ["cheap", "budget", "cache", "token"],
  cheap: ["cost", "cache", "budget"],
  lead: ["leadership", "team", "architecture", "review", "engineer"],
  leader: ["lead", "leadership", "team"],
  team: ["lead", "engineer", "leadership"],
  manage: ["lead", "team"],
  llm: ["gateway", "model", "anthropic", "openai", "gemini", "rag", "prompt"],
  gpt: ["openai", "llm"],
  ai: ["llm", "model", "inference", "rag"],
  rag: ["retrieval", "chromadb", "vector", "embedding", "semantic"],
  search: ["retrieval", "rag", "semantic", "vector"],
  vision: ["camera", "detection", "inference", "video", "opencv"],
  cv: ["vision", "camera", "video"],
  gpu: ["inference", "batched", "batching"],
  ml: ["model", "evaluation", "annotation", "inference", "training", "pytorch"],
  label: ["annotation", "annotator"],
  annotation: ["label", "annotator", "evaluation"],
  eval: ["evaluation", "metric"],
  devops: ["docker", "ci", "cd", "deploy", "github", "action", "prometheus"],
  deploy: ["docker", "ci", "cd", "deployment"],
  frontend: ["vue", "react", "typescript", "next"],
  backend: ["fastapi", "nestjs", "express", "node", "api"],
  database: ["postgresql", "mongodb", "redis", "sql", "timescaledb"],
  db: ["database", "postgresql", "mongodb"],
  blockchain: ["solidity", "smart", "contract", "web3"],
  crypto: ["blockchain", "solidity", "web3"],
  mobile: ["flutter", "app"],
  speech: ["voice", "audio", "tensorflow"],
  scale: ["concurrent", "scaled", "throughput", "multi"],
  tenant: ["multi", "rbac", "tenancy"],
  mcp: ["tool", "server"],
  agent: ["tool", "llm", "mcp"],
}

function stem(w: string): string {
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3)
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1)
  return w
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/real[\s-]?time/g, "realtime")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem)
}

function firstSentence(text: string, max = 150): string {
  const s = text.split(/(?<=[.!?])\s/)[0] ?? text
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s
}

function buildChunks(): Chunk[] {
  const chunks: Chunk[] = []
  const add = (c: Omit<Chunk, "tokens">) => chunks.push({ ...c, tokens: tokenize(`${c.title} ${c.text}`) })

  for (const p of projects) {
    const meta = projectMeta[p.id]
    const base = { key: `project:${p.id}`, kind: "project" as const, title: p.title, href: `/work/${p.id}/`, cluster: meta?.cluster ?? "fullstack" }
    add({ ...base, text: `${p.subtitle}. ${p.description}`, boost: 1.1 })
    add({ ...base, text: p.overview, boost: 1 })
    for (const h of p.highlights) add({ ...base, text: h, boost: 1 })
    add({ ...base, text: [...p.stack, ...p.tags].join(" "), boost: 0.8 })
  }
  for (const e of experience) {
    const base = { key: `role:${e.id}`, kind: "role" as const, title: `${e.role} · ${e.company}`, href: "/#log", cluster: experienceCluster[e.id] ?? "fullstack" }
    add({ ...base, text: e.summary, boost: 0.9 })
    for (const h of e.highlights) add({ ...base, text: h, boost: 0.8 })
    add({ ...base, text: e.skills.join(" "), boost: 0.7 })
  }
  add({
    key: "archive:v1",
    kind: "archive",
    title: "Portfolio v1 (2025–2026)",
    href: "/v1/",
    cluster: null,
    text: "Time machine: the first version of this portfolio website, archived as it was. Old previous earlier original former older past archive version v1 site design history.",
    boost: 1,
  })
  for (const x of expertise) {
    add({ key: `area:${x.id}`, kind: "area", title: x.title, href: "/#clusters", cluster: x.id as ClusterId, text: x.description, boost: 0.7 })
  }
  return chunks
}

let index: { chunks: Chunk[]; df: Map<string, number>; avgdl: number } | null = null

function getIndex() {
  if (index) return index
  const chunks = buildChunks()
  const df = new Map<string, number>()
  for (const c of chunks) for (const t of new Set(c.tokens)) df.set(t, (df.get(t) ?? 0) + 1)
  const avgdl = chunks.reduce((n, c) => n + c.tokens.length, 0) / chunks.length
  index = { chunks, df, avgdl }
  return index
}

const K1 = 1.2
const B = 0.75

export function search(query: string, limit = 3): Hit[] {
  const { chunks, df, avgdl } = getIndex()
  const qTokens = tokenize(query)
  if (qTokens.length === 0) return []

  // Weighted query terms: originals 1.0, expansions 0.45.
  const weights = new Map<string, number>()
  for (const t of qTokens) {
    weights.set(t, Math.max(weights.get(t) ?? 0, 1))
    for (const s of SYNONYMS[t] ?? []) {
      const st = stem(s)
      weights.set(st, Math.max(weights.get(st) ?? 0, 0.45))
    }
  }

  const N = chunks.length
  const best = new Map<string, { chunk: Chunk; score: number; second: number }>()
  for (const c of chunks) {
    let score = 0
    const dl = c.tokens.length
    for (const [t, w] of weights) {
      const n = df.get(t)
      if (!n) continue
      let tf = 0
      for (const tok of c.tokens) if (tok === t) tf++
      if (!tf) continue
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5))
      score += w * idf * ((tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * dl) / avgdl)))
    }
    score *= c.boost
    if (score <= 0) continue
    const prev = best.get(c.key)
    if (!prev) best.set(c.key, { chunk: c, score, second: 0 })
    else if (score > prev.score) best.set(c.key, { chunk: c, score, second: prev.score })
    else if (score > prev.second) prev.second = score
  }

  return [...best.values()]
    .map(({ chunk, score, second }) => {
      const total = score + 0.25 * second
      return {
        key: chunk.key,
        kind: chunk.kind,
        title: chunk.title,
        evidence: firstSentence(chunk.text),
        href: chunk.href,
        cluster: chunk.cluster,
        relevance: Math.round((1 - Math.exp(-total / 6)) * 100) / 100,
        total,
      }
    })
    .sort((a, b) => b.total - a.total)
    .slice(0, limit)
    .map(({ total: _t, ...hit }) => hit)
}
