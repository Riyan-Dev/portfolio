/** Prefix a public asset path with the deploy base path (GitHub Pages serves under /portfolio). */
export function withBase(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
  return `${base}${path.startsWith("/") ? path : `/${path}`}`
}

export const SITE_URL = "https://riyan-dev.github.io/portfolio"
