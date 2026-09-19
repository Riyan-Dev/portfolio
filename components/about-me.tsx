"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { GraduationCap } from "lucide-react"
import { profile, skills } from "@/lib/content"
import ExperienceTimeline from "@/components/experience-timeline"

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-3xl md:text-4xl font-bold mb-10 text-center">
      <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-500">
        {children}
      </span>
    </h2>
  )
}

export default function AboutMe() {
  return (
    <>
      {/* About */}
      <section id="about" className="py-20 bg-gradient-to-b from-black to-gray-900">
        <div className="container px-4 mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <SectionTitle>About</SectionTitle>
            <div className="flex flex-col md:flex-row-reverse items-center gap-10">
              <div className="md:w-1/3">
                <div className="relative w-56 h-56 md:w-64 md:h-64 mx-auto">
                  <Image
                    src="/portfolio/profile.jpg"
                    alt="Muhammad Riyan"
                    fill
                    className="rounded-lg object-cover shadow-lg"
                  />
                </div>
              </div>
              <div className="md:w-2/3 space-y-4 text-gray-300 text-lg leading-relaxed text-center md:text-left">
                {profile.summary.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                <div className="pt-2 flex items-start gap-3 justify-center md:justify-start text-base text-gray-400">
                  <GraduationCap className="w-5 h-5 mt-1 text-cyan-400 shrink-0" />
                  <div>
                    <div className="text-white font-medium">
                      {profile.education.degree}, {profile.education.school}
                    </div>
                    <div>{profile.education.period}</div>
                    <div className="text-sm">{profile.education.honors}</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Experience */}
      <section id="experience" className="py-20 bg-gray-900">
        <div className="container px-4 mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <SectionTitle>Experience</SectionTitle>
            <ExperienceTimeline />
          </motion.div>
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="py-20 bg-gradient-to-b from-gray-900 to-black">
        <div className="container px-4 mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <SectionTitle>Skills</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(skills).map(([category, items]) => (
                <div
                  key={category}
                  className="p-6 bg-gray-900/60 rounded-xl backdrop-blur-sm border border-gray-800"
                >
                  <h4 className="text-lg font-bold mb-4 text-cyan-400">{category}</h4>
                  <div className="flex flex-wrap gap-2">
                    {items.map((s) => (
                      <span
                        key={s}
                        className="px-3 py-1 text-sm rounded-full bg-gray-800 border border-gray-700 text-gray-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
