import type React from "react"
import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Muhammad Riyan | AI Full Stack Engineer",
  description:
    "Portfolio of Muhammad Riyan, an AI Full Stack Engineer who architects and ships production AI systems: LLM platforms, RAG and Text-to-SQL pipelines, real-time computer vision, and ML tooling.",
  generator: "Next.js",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
