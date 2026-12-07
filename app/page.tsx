import Header from "@/components/site/Header"
import Hero from "@/components/site/Hero"
import About from "@/components/site/About"
import Clusters from "@/components/site/Clusters"
import Work from "@/components/site/Work"
import Changelog from "@/components/site/Changelog"
import EducationStack from "@/components/site/EducationStack"
import ProofDescent from "@/components/site/ProofDescent"
import Footer from "@/components/site/Footer"
import SceneLayer from "@/components/gl/SceneLayer"

export default function Home() {
  return (
    <>
      <SceneLayer />
      <Header />
      <main id="main" className="relative z-10">
        <Hero />
        <About />
        <Clusters />
        <ProofDescent />
        <Work />
        <Changelog />
        <EducationStack />
      </main>
      <Footer />
    </>
  )
}
