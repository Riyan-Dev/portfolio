import type { ProjectShape as Shape } from "@/lib/content"

/**
 * CSS stand-in for each project's point-cloud shape. Phase 2 replaces these
 * with the WebGL cloud morphing into the same shapes (see design/PROMPTS.md).
 */
export default function ProjectShape({ shape, size = 300 }: { shape: Shape; size?: number }) {
  const s = size
  switch (shape) {
    case "ring":
      return (
        <div
          className="dot-cluster dot-ring"
          style={{ width: s, height: s, "--dot": "var(--color-accent)", "--gap": "7px", "--size": "1.3px" } as React.CSSProperties}
        />
      )
    case "tiles":
      return (
        <div className="relative" style={{ width: s * 0.74, height: s * 0.74 }}>
          <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(#26304a,#26304a)", backgroundSize: `${s / 17}px ${s / 17}px`, backgroundRepeat: "space" }} />
          {[[2, 1], [6, 5], [9, 3], [4, 8], [8, 9]].map(([cx, cy]) => (
            <span key={`${cx}-${cy}`} className="absolute bg-accent" style={{ left: `${cx * 10}%`, top: `${cy * 10}%`, width: s / 17, height: s / 17 }} />
          ))}
        </div>
      )
    case "film":
      return (
        <div className="relative" style={{ width: s * 1.4, height: s * 0.34 }}>
          <div
            className="absolute inset-0 border-y-[6px] border-dotted border-[#3a4562]"
            style={{ backgroundImage: "linear-gradient(90deg,#26304a 0 64px,transparent 64px 76px)", backgroundSize: "76px 100%" }}
          />
          <span className="absolute left-1/2 top-1/2 size-[52px] -translate-x-1/2 -translate-y-1/2 border-2 border-accent" />
        </div>
      )
    case "blocks":
      return (
        <div className="flex items-center gap-3.5">
          <span className="size-11 border-[1.5px] border-accent" />
          <span className="h-0.5 w-6 bg-[#3a4562]" />
          <span className="size-11 border-[1.5px] border-accent" />
          <span className="h-0.5 w-6 bg-[#3a4562]" />
          <span className="dot-cluster size-11 rounded-none [mask-image:none]" style={{ "--dot": "var(--color-accent)", "--gap": "6px" } as React.CSSProperties} />
        </div>
      )
    case "wave":
      return (
        <svg width={s * 1.2} height={s * 0.5} viewBox="0 0 360 150" aria-hidden>
          <path
            d="M10 75 C 50 5, 80 145, 120 75 S 190 -5, 230 75 S 300 135, 350 75"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray="0 9"
          />
        </svg>
      )
  }
}
