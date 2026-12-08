import type { Metadata } from "next"
import Header from "@/components/site/Header"
import Footer from "@/components/site/Footer"
import AboutHero from "@/components/about/AboutHero"
import { AboutEducation, AboutMessage, AboutSoftSkills, AboutStack } from "@/components/about/AboutSections"
import { aboutPage, profile } from "@/lib/content"

export const metadata: Metadata = {
  title: "About",
  description: `${profile.name}, ${aboutPage.role}: the tools I build with, how I work, and where I studied.`,
  alternates: { canonical: "/about/" },
}

/** The About page: its own hero (portrait + neural headset), then message, stack, soft skills, education. */
export default function AboutPage() {
  return (
    <>
      <div className="absolute inset-x-0 top-0 z-20">
        <Header home={false} />
      </div>
      <main id="main" className="relative z-10">
        <AboutHero />
        <AboutMessage />
        <AboutStack />
        <AboutSoftSkills />
        <AboutEducation />
      </main>
      <Footer />
    </>
  )
}
