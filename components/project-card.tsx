"use client"

import { motion } from "framer-motion"
import { ArrowUpRight, Calendar, Building2, User } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { Project } from "@/lib/content"

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <motion.button
          type="button"
          className="group w-full h-full text-left p-6 rounded-lg bg-gray-900 border border-gray-800 hover:border-purple-500 transition-all duration-300 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="text-xl font-bold text-white">{project.title}</h3>
            <ArrowUpRight className="w-5 h-5 text-gray-500 group-hover:text-purple-400 shrink-0 transition-colors" />
          </div>
          <p className="text-sm text-cyan-400 mb-3">{project.subtitle}</p>
          <p className="text-gray-400 mb-4 flex-1">{project.description}</p>
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-1 rounded-full bg-gradient-to-r from-purple-500/20 to-cyan-500/20 text-cyan-300"
              >
                {tag}
              </span>
            ))}
          </div>
          <span className="mt-4 text-xs text-gray-500 group-hover:text-gray-300 transition-colors">
            View details
          </span>
        </motion.button>
      </DialogTrigger>

      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-gray-950 border-gray-800 text-white p-0">
        <div className="p-6 md:p-8">
          <DialogHeader className="text-left space-y-2">
            <DialogTitle className="text-2xl md:text-3xl font-bold text-white">
              {project.title}
            </DialogTitle>
            <DialogDescription className="text-cyan-400 text-base">
              {project.subtitle}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-gray-400">
            <span className="inline-flex items-center gap-2">
              <Calendar className="w-4 h-4" /> {project.period}
            </span>
            <span className="inline-flex items-center gap-2">
              <User className="w-4 h-4" /> {project.role}
            </span>
            {project.organization && (
              <span className="inline-flex items-center gap-2">
                <Building2 className="w-4 h-4" /> {project.organization}
              </span>
            )}
          </div>

          <section className="mt-6">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-2">
              Overview
            </h4>
            <p className="text-gray-300 leading-relaxed">{project.overview}</p>
          </section>

          <section className="mt-6">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-2">
              What I built
            </h4>
            <ul className="space-y-3">
              {project.highlights.map((item, i) => (
                <li key={i} className="flex gap-3 text-gray-300 leading-relaxed">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-2">
              Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 text-sm rounded-full bg-gray-900 border border-gray-800 text-gray-300"
                >
                  {s}
                </span>
              ))}
            </div>
          </section>

          {project.links && project.links.length > 0 && (
            <section className="mt-6 flex flex-wrap gap-3">
              {project.links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300"
                >
                  {l.label} <ArrowUpRight className="w-4 h-4" />
                </a>
              ))}
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
