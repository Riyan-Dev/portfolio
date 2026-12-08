import {
  siAnthropic,
  siCelery,
  siCplusplus,
  siDart,
  siDigitalocean,
  siDocker,
  siExpress,
  siFastapi,
  siFfmpeg,
  siFirebase,
  siFlask,
  siFlutter,
  siGithubactions,
  siGo,
  siGooglegemini,
  siGrafana,
  siJavascript,
  siKong,
  siLangchain,
  siMinio,
  siModelcontextprotocol,
  siMongodb,
  siMongoose,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siOllama,
  siOpencv,
  siPostgresql,
  siPrisma,
  siPrometheus,
  siPython,
  siPytorch,
  siRaspberrypi,
  siReact,
  siRedis,
  siSocketdotio,
  siSolidity,
  siSqlalchemy,
  siSwagger,
  siTensorflow,
  siTimescale,
  siTypescript,
  siVuedotjs,
  siWeb3dotjs,
  type SimpleIcon,
} from "simple-icons"

/**
 * Logos for the About page stack. Imported on the server only (AboutStack is a server
 * component), so the icon library never reaches the browser.
 *  - brand: a Simple Icons logo (CC0), drawn in the text colour, its brand colour on hover;
 *  - glyph: a plain line icon for practices that have no logo (RAG, caching, protocols…);
 *  - mono: a two-letter tile for tools Simple Icons doesn't carry.
 */
export type TechIcon =
  | { kind: "brand"; path: string; hover: string }
  | { kind: "glyph"; paths: string[] }
  | { kind: "mono"; text: string }

const BRANDS: Record<string, SimpleIcon> = {
  python: siPython,
  typescript: siTypescript,
  javascript: siJavascript,
  "c++": siCplusplus,
  go: siGo,
  mcp: siModelcontextprotocol,
  pytorch: siPytorch,
  opencv: siOpencv,
  langchain: siLangchain,
  anthropic: siAnthropic,
  gemini: siGooglegemini,
  ollama: siOllama,
  fastapi: siFastapi,
  nestjs: siNestjs,
  "node.js": siNodedotjs,
  express: siExpress,
  sqlalchemy: siSqlalchemy,
  prisma: siPrisma,
  celery: siCelery,
  "socket.io": siSocketdotio,
  "vue 3": siVuedotjs,
  "vue.js": siVuedotjs,
  react: siReact,
  "next.js": siNextdotjs,
  postgresql: siPostgresql,
  timescaledb: siTimescale,
  mongodb: siMongodb,
  redis: siRedis,
  minio: siMinio,
  docker: siDocker,
  kong: siKong,
  "github actions": siGithubactions,
  prometheus: siPrometheus,
  grafana: siGrafana,
  ffmpeg: siFfmpeg,
  "raspberry pi": siRaspberrypi,
  digitalocean: siDigitalocean,
  flutter: siFlutter,
  flask: siFlask,
  mongoose: siMongoose,
  swagger: siSwagger,
  solidity: siSolidity,
  web3: siWeb3dotjs,
  dart: siDart,
  firebase: siFirebase,
  tensorflow: siTensorflow,
}

/** 24 × 24 line icons, stroke only. */
const GLYPHS: Record<string, string[]> = {
  sql: ["M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Z", "M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6", "M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"],
  rag: ["M5 3h9l4 4v5", "M14 3v4h4", "M5 3v18h7", "M8 9h5M8 13h3", "M19 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z", "M18.2 19.2 21 22"],
  "text-to-sql": ["M3 5h9M3 9h6M3 13h4", "M10 13h4m-1.5-1.5L14 13l-1.5 1.5", "M15 14c0-1.1 1.6-2 3.5-2s3.5.9 3.5 2-1.6 2-3.5 2-3.5-.9-3.5-2Z", "M15 14v5c0 1.1 1.6 2 3.5 2s3.5-.9 3.5-2v-5"],
  "prompt engineering": ["M3 5h18v14H3Z", "M7 10l3 2-3 2", "M12 15h5"],
  "semantic caching": ["M13 2 4 14h7l-1 8 9-12h-7l1-8Z"],
  "llm cost optimization": ["M3 3v18h18", "M7 8l4 4 3-3 5 6", "M19 11v4h-4"],
  "tcp/udp/mpeg-ts": ["M7 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z", "M21 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z", "M21 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z", "M7 12h4l6-6.2M11 12l6 6.2"],
  "python multiprocessing": ["M7 7h10v10H7Z", "M10 10h4v4h-4Z", "M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3"],
  rpicam: ["M4 8h3l2-3h6l2 3h3v11H4Z", "M15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z"],
  pgvector: ["M4 4v16h16", "M4 20 16 8", "M10.5 8H16v5.5", "M19 17h.01M8 6h.01M20 12h.01"],
}

const MONO: Record<string, string> = {
  openai: "Oa",
  xai: "xA",
  chromadb: "Ch",
  truffle: "Tr",
  ganache: "Ga",
  "fabric.js": "Fa",
}

/** Dark brand colours (black, navy, charcoal) would vanish on the page; those hover white. */
function hoverColour(hex: string) {
  const n = parseInt(hex, 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return lum < 0.06 ? "var(--color-ink)" : `#${hex}`
}

export function techIcon(name: string): TechIcon {
  const key = name.toLowerCase()
  const brand = BRANDS[key]
  if (brand) return { kind: "brand", path: brand.path, hover: hoverColour(brand.hex) }
  const glyph = GLYPHS[key]
  if (glyph) return { kind: "glyph", paths: glyph }
  const words = name.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/)
  if (MONO[key]) return { kind: "mono", text: MONO[key] }
  const text = words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)
  return { kind: "mono", text: text.charAt(0).toUpperCase() + text.slice(1) }
}

/** Stable id for a tool's logo in the stack sprite (app/about/stack-icons.svg). */
export const iconId = (name: string) => "t-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
