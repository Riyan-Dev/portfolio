"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import {
  Github,
  Linkedin,
  Calendar,
  FileText,
  Mail,
  Cpu,
  Video,
  Braces,
  Database,
  FlaskConical,
  Users,
} from "lucide-react"
import { Link as ScrollLink } from "react-scroll"
import CustomCursor from "@/components/custom-cursor"
import Navbar from "@/components/navbar"
import SocialIcon from "@/components/social-icon"
import { Button } from "@/components/ui/button"
import AboutMe from "@/components/about-me"
import Loading from "@/components/loading"
import FluidCursor from "@/components/fluid-cursor"
import ProjectCard from "@/components/project-card"
import { profile, expertise, projects } from "@/lib/content"

const expertiseIcons: Record<string, React.ReactNode> = {
  llm: <Cpu className="w-10 h-10 text-purple-500" />,
  cv: <Video className="w-10 h-10 text-cyan-500" />,
  fullstack: <Braces className="w-10 h-10 text-purple-500" />,
  data: <Database className="w-10 h-10 text-cyan-500" />,
  mlops: <FlaskConical className="w-10 h-10 text-purple-500" />,
  leadership: <Users className="w-10 h-10 text-cyan-500" />,
}

export default function Home() {
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(true)
  const { scrollYProgress } = useScroll()

  // Parallax transforms
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -500])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8])

  useEffect(() => {
    setMounted(true)
    const timer = setTimeout(() => setLoading(false), 1200)
    return () => clearTimeout(timer)
  }, [])

  if (!mounted) return null
  if (loading) return <Loading />

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get("name") || "")
    const message = String(data.get("message") || "")
    const subject = encodeURIComponent(`Portfolio contact from ${name || "visitor"}`)
    const body = encodeURIComponent(message)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  }

  const featured = projects.filter((p) => p.featured)
  const other = projects.filter((p) => !p.featured)

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 z-0 overflow-hidden bg-slate-100">
        <FluidCursor />
      </div>
      <div className="relative z-50">
        <CustomCursor />
        <Navbar />
      </div>

      {/* Hero */}
      <motion.section
        id="home"
        className="fixed top-0 left-0 w-full h-screen flex items-center justify-center overflow-hidden"
        initial={{ opacity: 1, y: 0, scale: 1 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
        transition={{ type: "spring", stiffness: 60, damping: 20 }}
      >
        <div className="container relative z-20 px-4 mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="text-center"
          >
            <motion.h1
              className="text-4xl md:text-6xl lg:text-8xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-black via-slate-600 to-black relative"
              animate={{
                textShadow: [
                  "0 0 40px rgba(6, 182, 212, 0.6)",
                  "0 0 80px rgba(6, 182, 212, 0.9)",
                  "0 0 40px rgba(6, 182, 212, 0.6)",
                ],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              {profile.name}
            </motion.h1>
            <h2 className="text-xl md:text-2xl mb-3 text-gray-900 font-medium">{profile.title}</h2>
            <p className="text-base md:text-lg mb-8 text-gray-700 max-w-2xl mx-auto">{profile.tagline}</p>
            <div className="flex flex-wrap justify-center gap-4">
              <ScrollLink to="projects" smooth={true} duration={500}>
                <Button className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-white">
                  View Projects
                </Button>
              </ScrollLink>
              <ScrollLink to="contact" smooth={true} duration={500}>
                <Button
                  variant="outline"
                  className="bg-transparent border-2 border-purple-500 text-black hover:bg-purple-500 hover:text-white transition-all duration-300"
                >
                  Contact
                </Button>
              </ScrollLink>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Content */}
      <div className="relative z-30 bg-black" style={{ marginTop: "100vh" }}>
        <AboutMe />

        {/* Expertise */}
        <motion.section
          id="expertise"
          className="py-20 bg-black"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="container px-4 mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-500">
                Expertise
              </span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {expertise.map((item) => (
                <ServiceCard
                  key={item.id}
                  icon={expertiseIcons[item.id]}
                  title={item.title}
                  description={item.description}
                />
              ))}
            </div>
          </div>
        </motion.section>

        {/* Projects */}
        <motion.section
          id="projects"
          className="py-20 bg-gradient-to-b from-gray-900 to-black"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="container px-4 mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-500">
                Projects
              </span>
            </h2>
            <p className="text-center text-gray-400 mb-12">Select a project to see the full details.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
            {other.length > 0 && (
              <>
                <h3 className="text-xl font-semibold text-gray-300 mt-16 mb-6 text-center">Earlier work</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {other.map((p) => (
                    <ProjectCard key={p.id} project={p} />
                  ))}
                </div>
              </>
            )}
          </div>
        </motion.section>

        {/* Contact */}
        <motion.section
          id="contact"
          className="py-20 bg-black"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="container px-4 mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-500">
                Contact
              </span>
            </h2>
            <div className="max-w-3xl mx-auto">
              <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-400">
                      Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      className="mt-1 block w-full rounded-md bg-gray-800 border-gray-700 text-white px-4 py-3"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-400">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      className="mt-1 block w-full rounded-md bg-gray-800 border-gray-700 text-white px-4 py-3"
                    ></textarea>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Send Email
                  </Button>
                </form>
                <div className="mt-6 text-center">
                  <p className="text-gray-400 mb-3">Or</p>
                  <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <a
                      href={profile.calendly}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      Schedule a Meeting
                    </a>
                    <a
                      href={profile.cv}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md text-white bg-gray-700 hover:bg-gray-600"
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      Download CV
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Footer */}
        <footer className="py-12 bg-gradient-to-t from-gray-900 to-black">
          <div className="container px-4 mx-auto">
            <div className="flex flex-wrap justify-center gap-6 mb-8">
              <SocialIcon icon={<Github />} href={profile.github} label="GitHub" />
              <SocialIcon icon={<Linkedin />} href={profile.linkedin} label="LinkedIn" />
              <SocialIcon icon={<Mail />} href={`mailto:${profile.email}`} label="Email" />
            </div>
            <div className="text-center text-gray-500 text-sm">
              <p>
                {new Date().getFullYear()} {profile.name}
              </p>
              <a href={`mailto:${profile.email}`} className="text-cyan-400 hover:text-cyan-300">
                {profile.email}
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

function ServiceCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <motion.div
      className="p-6 rounded-lg bg-gray-900 border border-gray-800 hover:border-purple-500 transition-all duration-300 text-center md:text-left"
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className="mb-4 flex justify-center md:justify-start">{icon}</div>
      <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </motion.div>
  )
}
