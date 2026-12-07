import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import "./globals.css"
import SmoothScroll from "@/components/motion/SmoothScroll"
import TimeMachineOverlay from "@/components/site/TimeMachineOverlay"
import { profile } from "@/lib/content"
import { SITE_URL } from "@/lib/site"

// Self-hosted from @fontsource so builds never depend on Google Fonts being reachable.
const interTight = localFont({
  src: "../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2",
  variable: "--font-inter-tight",
  weight: "100 900",
  display: "swap",
})
const instrumentSerif = localFont({
  src: [
    { path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
})
const jetbrainsMono = localFont({
  src: "../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  display: "swap",
})

const description =
  "Muhammad Riyan, AI Full Stack Engineer. I architect and ship production AI systems: LLM gateways, RAG and Text-to-SQL pipelines, real-time computer-vision streaming, and the evaluation tooling behind the models."

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: `${profile.name} · ${profile.title}`, template: `%s · ${profile.name}` },
  description,
  openGraph: { type: "website", title: `${profile.name} · ${profile.title}`, description, url: `${SITE_URL}/`, siteName: profile.name },
  twitter: { card: "summary_large_image", title: `${profile.name} · ${profile.title}`, description },
  alternates: { canonical: "/" },
}

export const viewport: Viewport = { themeColor: "#050608", width: "device-width", initialScale: 1 }

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.title,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
  alumniOf: profile.education.school,
  url: `${SITE_URL}/`,
  sameAs: [profile.linkedin, profile.github],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${interTight.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
          Skip to content
        </a>
        <SmoothScroll />
        {children}
        <TimeMachineOverlay />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </body>
    </html>
  )
}
