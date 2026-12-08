"use client"

import dynamic from "next/dynamic"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { aboutPage, profile } from "@/lib/content"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { prefersReducedMotion } from "@/lib/motion"
import { withBase } from "@/lib/site"
import { webglAvailable } from "@/lib/webgl"

const PortraitCanvas = dynamic(() => import("./PortraitCanvas"), { ssr: false })

const repeat = (s: string, n = 6) => Array.from({ length: n }, () => s).join("  ·  ")

/**
 * The About page's own hero, after the Lando Norris hero:
 *  1. Full-height black-and-white portrait over live contour lines; a fluid trail behind
 *     the pointer reveals the helmet over the head, its linings pulsing (PortraitCanvas).
 *     Everything fades in on load.
 *  2. Scrolling (pinned, ~1.6 screens): the portrait shrinks into a card while two giant
 *     rows, serif and sans, slide past each other behind it.
 *  3. It shrinks again and dims; then, as the message section slides up over the end of
 *     the hero, the card drifts up and fades with the rows and the map lines.
 * Server HTML is the plain photo with the name; no WebGL falls back to the photo; reduced
 * motion keeps the first frame with no pinning.
 */
export default function AboutHero() {
  const [gl, setGl] = useState(false)
  const [ready, setReady] = useState(false)
  const [still, setStill] = useState(false)
  const [mobile, setMobile] = useState(false)
  const root = useRef<HTMLElement>(null)
  // The portrait canvas only draws while the hero is on screen.
  const [onScreen, setOnScreen] = useState(true)
  // …and not once it has faded out at the end of the hero.
  const [stageGone, setStageGone] = useState(false)
  const goneRef = useRef(false)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "100px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    setGl(webglAvailable())
    setStill(prefersReducedMotion())
    setMobile(window.innerWidth < 768)
  }, [])

  useLayoutEffect(() => {
    const el = root.current
    if (!el || still) return
    const ctx = gsap.context(() => {
      const stage = el.querySelector<HTMLElement>("[data-stage]")
      // Load-in: the chrome rises in after the portrait has started to appear.
      gsap.from("[data-chrome] > *", { y: 28, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "expo.out", delay: 0.7 })
      gsap.set("[data-rows]", { autoAlpha: 0 })
      // The next section (the message) slides up over the end of the hero; see globals.css.
      el.dataset.motion = "on"
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (st) => {
            const gone = st.progress > 0.9
            if (gone !== goneRef.current) {
              goneRef.current = gone
              setStageGone(gone)
            }
          },
        },
      })
      tl.to("[data-chrome]", { autoAlpha: 0, y: 24, duration: 0.08, ease: "power1.in" }, 0)
      // Into a card (radius and outline set once; the scale carries the motion).
      tl.set(stage, { borderRadius: 48, backgroundColor: "rgba(13,16,22,1)", boxShadow: "0 0 0 1px rgba(255,255,255,0.06)" }, 0.04)
      tl.to(stage, { scale: 0.62, duration: 0.32, ease: "power2.inOut" }, 0.04)
      tl.to("[data-rows]", { autoAlpha: 1, duration: 0.14 }, 0.12)
      tl.fromTo("[data-row='a']", { xPercent: 4 }, { xPercent: -34, duration: 1 }, 0)
      tl.fromTo("[data-row='b']", { xPercent: -38 }, { xPercent: 2, duration: 1 }, 0)
      // Smaller and a little dimmer (an overlay, not a CSS filter on the canvas).
      tl.to(stage, { scale: 0.42, duration: 0.22, ease: "power2.inOut" }, 0.36)
      tl.to("[data-dim]", { opacity: 0.3, duration: 0.22 }, 0.36)
      // Hand-over: as the message rises from below, the card drifts up and fades, the rows
      // fade, and the map lines go, so nothing ends on a hard edge.
      tl.to(stage, { scale: 0.34, yPercent: -14, autoAlpha: 0, duration: 0.26, ease: "power2.in" }, 0.6)
      tl.to("[data-rows]", { autoAlpha: 0, duration: 0.2, ease: "power1.in" }, 0.62)
      tl.to("[data-backdrop]", { autoAlpha: 0, duration: 0.3 }, 0.6)
    }, el)
    requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      ctx.revert()
      delete el.dataset.motion
    }
  }, [still])

  return (
    <section ref={root} data-about-hero aria-labelledby="about-title" className={`relative ${still ? "h-dvh" : "h-[260vh]"}`}>
      <div className="sticky top-0 h-dvh overflow-hidden">
        {/* Map lines, as on the reference. */}
        <div
          aria-hidden
          data-backdrop
          className="absolute inset-0 bg-cover bg-center opacity-70"
          style={{ backgroundImage: `url(${withBase("/about/contours.svg")})` }}
        />

        {/* Two giant rows that slide past each other behind the card. */}
        {!still && (
        <div data-rows aria-hidden className="invisible pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col gap-1">
          <p data-row="a" className="text-orb whitespace-nowrap font-serif text-[clamp(64px,11vw,190px)] italic leading-[0.95]">
            {repeat(aboutPage.marquee[0])}
          </p>
          <p data-row="b" className="whitespace-nowrap text-[clamp(52px,9vw,160px)] font-semibold uppercase leading-[0.92] tracking-[-0.04em] text-ink">
            {repeat(aboutPage.marquee[1], 4)}
          </p>
        </div>
        )}

        {/* The portrait (3D when available), which shrinks into a card. */}
        <div data-stage className="absolute inset-0 origin-center overflow-hidden will-change-transform">
          {gl && !still ? <PortraitCanvas onReady={() => setReady(true)} mobile={mobile} active={onScreen && !stageGone} /> : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBase(aboutPage.photo)}
            alt={`Portrait of ${profile.name}`}
            className={`absolute bottom-0 left-1/2 max-w-none -translate-x-1/2 transition-opacity duration-700 ${
              ready ? "opacity-0" : "opacity-100"
            }`}
            style={{
              // Same framing as PortraitCanvas: head top 12% down, photo at most 1.25 screens wide.
              height: "min(110dvh, 222vw)",
              top: "calc(12dvh - min(110dvh, 222vw) * 0.1358)",
              bottom: "auto",
            }}
          />
          <div data-dim aria-hidden className="pointer-events-none absolute inset-0 bg-paper opacity-0" />
        </div>

        {/* Hero chrome: a "now" card bottom-left, the name bottom-right. */}
        <div data-chrome className="absolute bottom-6 left-[clamp(20px,4vw,56px)] hidden w-[188px] md:block [clip-path:polygon(0_0,calc(100%-18px)_0,100%_18px,100%_100%,0_100%)] border border-hairline bg-card/80 p-4 backdrop-blur-sm">
          <p className="label-mono text-muted">{aboutPage.now.label}</p>
          <p className="mt-2 text-[15px] font-semibold leading-tight">{aboutPage.now.line}</p>
          <p className="text-sm text-ink-2">{aboutPage.now.place}</p>
        </div>
        <div data-chrome className="absolute bottom-6 left-5 right-5 flex flex-col gap-1 md:left-auto md:right-[clamp(20px,4vw,56px)] md:items-end md:text-right">
          <h1 id="about-title" className="text-[clamp(26px,3vw,40px)] font-semibold leading-none tracking-[-0.03em]">
            {profile.name}
          </h1>
          <p className="text-orb font-serif text-[clamp(20px,2vw,28px)] italic">{aboutPage.role}</p>
          <p className="label-mono mt-2 hidden text-muted md:block">Move your cursor · Scroll ↓</p>
        </div>
      </div>
    </section>
  )
}
