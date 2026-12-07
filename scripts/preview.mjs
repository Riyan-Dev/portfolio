// Serve out/ under /portfolio, like GitHub Pages does. Used by `npm run preview`.
import { createServer } from "node:http"
import { readFile, stat } from "node:fs/promises"
import { extname, join, normalize } from "node:path"

const BASE = "/portfolio"
const ROOT = join(process.cwd(), "out")
const PORT = Number(process.env.PORT ?? 4000)
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".woff2": "font/woff2", ".pdf": "application/pdf", ".ico": "image/x-icon", ".webp": "image/webp",
}

async function resolve(urlPath) {
  const rel = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "")
  let file = join(ROOT, rel)
  if (!file.startsWith(ROOT)) return null
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html")
    await stat(file)
    return file
  } catch {
    return null
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://x")
  if (url.pathname === "/" || url.pathname === BASE) {
    res.writeHead(302, { Location: `${BASE}/` }).end()
    return
  }
  if (!url.pathname.startsWith(`${BASE}/`)) {
    res.writeHead(404).end("Not under /portfolio")
    return
  }
  const file = await resolve(url.pathname.slice(BASE.length))
  if (!file) {
    const notFound = await readFile(join(ROOT, "404.html")).catch(() => "Not found")
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(notFound)
    return
  }
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" })
  res.end(await readFile(file))
}).listen(PORT, () => console.log(`Preview: http://localhost:${PORT}${BASE}/`))
