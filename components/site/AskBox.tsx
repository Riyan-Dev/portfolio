"use client"

import Link from "next/link"
import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { search, type Hit } from "@/lib/retrieval"
import { focusStore } from "@/lib/focus-store"
import { gsap } from "@/lib/gsap"
import { prefersReducedMotion } from "@/lib/motion"
import TimeMachineLink from "./TimeMachineLink"

const SUGGESTIONS = ["real-time video", "LLM cost", "Text-to-SQL", "team lead"]
const KIND_LABEL: Record<Hit["kind"], string> = { project: "Project", role: "Role", area: "Area", archive: "Archive" }

/**
 * "Ask my work": retrieval over every project, role and area, in the browser.
 * The top hit focuses its cluster in the point cloud; hovering a result refocuses.
 */
export default function AskBox() {
  const [query, setQuery] = useState("")
  const [hits, setHits] = useState<Hit[] | null>(null)
  const [run, setRun] = useState(0)
  const listRef = useRef<HTMLOListElement>(null)
  const inputId = useId()

  function ask(q: string) {
    const trimmed = q.trim()
    if (!trimmed) return
    const result = search(trimmed)
    setHits(result)
    setRun((n) => n + 1)
    const top = result[0]
    focusStore.set(top?.cluster ? { cluster: top.cluster, caption: top.title } : { cluster: null, caption: null })
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    ask(query)
  }

  // Titles decode from random characters, like a HUD readout.
  useEffect(() => {
    const list = listRef.current
    if (!list || !hits?.length || prefersReducedMotion()) return
    const tweens = Array.from(list.querySelectorAll<HTMLElement>("[data-scramble]")).map((el, i) =>
      gsap.to(el, {
        duration: 0.7,
        delay: i * 0.08,
        scrambleText: { text: el.dataset.scramble ?? "", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", speed: 0.8 },
      }),
    )
    return () => tweens.forEach((t) => t.kill())
  }, [hits, run])

  return (
    <form
      id="ask"
      role="search"
      onSubmit={onSubmit}
      className="flex max-w-[600px] scroll-mt-6 flex-col gap-3 rounded-2xl border border-hairline bg-card/80 p-4 backdrop-blur-sm transition-colors duration-200 ease-ui focus-within:border-accent/60"
    >
      <label htmlFor={inputId} className="label-mono text-muted">
        Ask my work · retrieval over every project and role
      </label>
      <div className="flex gap-2.5">
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Has he scaled real-time video?"
          autoComplete="off"
          className="h-12 min-w-0 flex-1 rounded-[10px] border border-hairline bg-paper px-3.5 text-base text-ink placeholder:text-muted focus:border-ink focus:outline-none"
        />
        <button
          type="submit"
          className="h-12 rounded-[10px] bg-orb px-5 text-[15px] font-semibold"
        >
          Retrieve
        </button>
      </div>

      <div aria-live="polite" className="min-h-[38px]">
        {hits === null && (
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="py-1.5 text-muted">Try:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setQuery(s)
                  ask(s)
                }}
                className="rounded-full border border-hairline px-3 py-1.5 transition-colors duration-200 ease-ui hover:border-ink"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {hits !== null && hits.length === 0 && (
          <p className="text-sm text-ink-2">
            Nothing close enough. Try “real-time video”, “LLM cost” or “team lead”.
          </p>
        )}

        {hits !== null && hits.length > 0 && (
          <ol ref={listRef} className="flex flex-col">
            {hits.map((h, i) => {
              const focus = () => focusStore.set(h.cluster ? { cluster: h.cluster, caption: h.title } : { cluster: null, caption: null })
              const cls = "grid grid-cols-[44px_1fr] gap-3 rounded-lg px-1 py-2 transition-colors duration-200 ease-ui hover:bg-paper"
              const body = (
                <>
                  <span className={`label-mono pt-0.5 tabular-nums ${i === 0 ? "text-accent" : "text-muted"}`}>
                    {h.relevance.toFixed(2)}
                  </span>
                  <span className="min-w-0 text-sm leading-snug">
                    <span className="font-semibold" data-scramble={h.title}>
                      {h.title}
                    </span>
                    <span className="text-muted"> · {KIND_LABEL[h.kind]}</span>
                    <span className="mt-0.5 block text-ink-2">{h.evidence}</span>
                  </span>
                </>
              )
              return (
                <li key={`${run}-${h.key}`}>
                  {h.kind === "archive" ? (
                    <TimeMachineLink onMouseEnter={focus} onFocus={focus} className={cls}>
                      {body}
                    </TimeMachineLink>
                  ) : (
                    <Link href={h.href} onMouseEnter={focus} onFocus={focus} className={cls}>
                      {body}
                    </Link>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </form>
  )
}
