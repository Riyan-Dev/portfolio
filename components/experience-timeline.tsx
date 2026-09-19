"use client"

import { useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { Calendar, MapPin, Building2, ChevronDown } from "lucide-react"
import { experience } from "@/lib/content"

export default function ExperienceTimeline() {
  return (
    <div className="relative">
      <div className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-0 h-full w-0.5 bg-gradient-to-b from-purple-500 to-cyan-500" />
      <div className="space-y-8">
        {experience.map((item, index) => (
          <ExperienceItem key={item.id} item={item} index={index} />
        ))}
      </div>
    </div>
  )
}

type Item = (typeof experience)[number]

function ExperienceItem({ item, index }: { item: Item; index: number }) {
  // First role expanded by default so the page doesn't look empty.
  const [open, setOpen] = useState(index === 0)
  const side = index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      viewport={{ once: true }}
      className={`relative flex flex-col ${side} gap-8 pl-12 md:pl-0`}
    >
      <div className="absolute left-4 md:left-1/2 -translate-x-1/2 top-8 w-4 h-4 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 ring-4 ring-black" />

      <div className="md:w-1/2">
        <div className="p-6 bg-gray-900/60 rounded-xl backdrop-blur-sm border border-gray-800">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-gray-800 overflow-hidden shrink-0">
              <Image src={item.logo} alt={item.company} width={48} height={48} className="rounded-full object-cover" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xl font-bold text-white">{item.role}</h3>
              <h4 className="text-lg text-cyan-400">{item.company}</h4>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-gray-400 text-sm mt-1">
                <span className="inline-flex items-center gap-1"><Calendar className="w-4 h-4" />{item.period}</span>
                <span className="inline-flex items-center gap-1"><MapPin className="w-4 h-4" />{item.location}</span>
                <span className="inline-flex items-center gap-1"><Building2 className="w-4 h-4" />{item.type}</span>
              </div>
            </div>
          </div>

          <p className="text-gray-300 mt-4">{item.summary}</p>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="mt-3 inline-flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300"
          >
            {open ? "Hide details" : "Show details"}
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>

          <AnimatePresence initial={false}>
            {open && (
              <motion.ul
                key="highlights"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden mt-3 space-y-2"
              >
                {item.highlights.map((h, i) => (
                  <li key={i} className="flex gap-3 text-gray-400 text-sm leading-relaxed">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap gap-2 mt-4">
            {item.skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 text-xs rounded-full bg-gradient-to-r from-purple-500/10 to-cyan-500/10 text-cyan-300 border border-cyan-500/20"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
