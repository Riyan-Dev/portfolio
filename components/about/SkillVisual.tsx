import type { CSSProperties } from "react"

/**
 * Small looping drawings for the "How I work" cards, one per soft skill (the `visual`
 * key in aboutPage.softSkills). Line work in the muted text colour with orb-pink/blue
 * marks; the motion is plain CSS (`.sv-*` in globals.css) and stops with reduced motion.
 * Each drawing shows the fact on its card, nothing more.
 */
const d = (s: number, dur?: number): CSSProperties => ({ animationDelay: `${s}s`, ...(dur ? { animationDuration: `${dur}s` } : {}) })

function Orb({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--color-orb-pink)" />
        <stop offset="1" stopColor="var(--color-orb-blue)" />
      </linearGradient>
    </defs>
  )
}

/** Leading teams: a lead sending work to six engineers. */
function Team() {
  const ys = [16, 38, 60, 82, 104, 126]
  return (
    <>
      <Orb id="sv-orb-team" />
      {ys.map((y) => (
        <path key={`l${y}`} className="sv-faint" d={`M50 70 C 110 70, 120 ${y}, 184 ${y}`} />
      ))}
      {ys.map((y, i) => (
        <path key={`p${y}`} className="sv-packet" pathLength={100} d={`M50 70 C 110 70, 120 ${y}, 184 ${y}`} style={d(i * 0.42)} />
      ))}
      <circle className="sv-ring" cx="38" cy="70" r="12" />
      <circle cx="38" cy="70" r="11" fill="url(#sv-orb-team)" />
      {ys.map((y, i) => (
        <circle key={`n${y}`} className="sv-node sv-blink" cx="192" cy={y} r="6" style={d(i * 0.42)} />
      ))}
    </>
  )
}

/** Owning architecture: a gateway, three services and a store, with requests flowing through. */
function Architecture() {
  const routes = ["M120 30 V44 H42 V95 H120 V108", "M120 30 V108", "M120 30 V44 H198 V95 H120 V108"]
  return (
    <>
      <Orb id="sv-orb-arch" />
      {routes.map((r) => (
        <path key={r} className="sv-faint" d={r} />
      ))}
      {routes.map((r, i) => (
        <path key={`p${r}`} className="sv-packet" pathLength={100} d={r} style={d(i * 0.9, 2.7)} />
      ))}
      <rect x="88" y="8" width="64" height="22" rx="5" className="sv-box" style={{ stroke: "url(#sv-orb-arch)" }} />
      <path className="sv-faint" d="M100 19h22M128 19h12" />
      {[14, 92, 170].map((x, i) => (
        <g key={x}>
          <rect x={x} y="58" width="56" height="24" rx="5" className="sv-box sv-blink-stroke" style={d([0.9, 0, 1.8][i], 2.7)} />
          <path className="sv-faint" d={`M${x + 10} 67h20M${x + 10} 73h30`} />
        </g>
      ))}
      <path className="sv-box" d="M92 112c0-2.8 6.3-5 14-5h28c7.7 0 14 2.2 14 5v16c0 2.8-6.3 5-14 5h-28c-7.7 0-14-2.2-14-5Z" />
      <path className="sv-faint" d="M92 112c0 2.8 6.3 5 14 5h28c7.7 0 14-2.2 14-5" />
    </>
  )
}

/** Shipping end to end: backend → frontend → streaming → inference, one pass along the line. */
function Pipeline() {
  const path = "M20 100 C 50 100, 60 40, 90 40 S 130 100, 160 100 S 196 40, 224 40"
  const nodes: [number, number][] = [
    [20, 100],
    [90, 40],
    [160, 100],
    [224, 40],
  ]
  return (
    <>
      <Orb id="sv-orb-pipe" />
      <path className="sv-faint" d={path} />
      <path className="sv-comet" pathLength={100} d={path} stroke="url(#sv-orb-pipe)" />
      {nodes.map(([x, y], i) => (
        <g key={x}>
          <circle className="sv-node sv-blink" cx={x} cy={y} r="8" style={d(i * 1.2, 3.6)} />
          <path className="sv-faint" d={`M${x - 3} ${y}h6`} />
        </g>
      ))}
      <path className="sv-faint" d="M20 124h204" strokeDasharray="2 6" />
    </>
  )
}

/** Spending wisely: the per-query cost bar falling to a tenth. */
function Cost() {
  return (
    <>
      <Orb id="sv-orb-cost" />
      <path className="sv-faint" d="M16 130h208" />
      <rect x="40" y="20" width="46" height="110" rx="4" className="sv-box" strokeDasharray="4 4" />
      <rect x="150" y="20" width="46" height="110" rx="4" fill="url(#sv-orb-cost)" className="sv-shrink" />
      <path className="sv-faint" d="M63 12 C 110 12, 140 60, 173 112" strokeDasharray="3 5" />
      <path className="sv-arrow" d="M166 104l7 8 2-10" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <path key={i} className="sv-faint" d={`M36 ${130 - i * 11}h4`} />
      ))}
    </>
  )
}

/** Reviewing code: a pass down the file, each line checked; one line rewritten. */
function Review() {
  const lines: [number, number][] = [
    [30, 120],
    [44, 92],
    [44, 140],
    [58, 70],
    [44, 118],
    [30, 84],
  ]
  return (
    <>
      <rect className="sv-scan" x="0" y="10" width="240" height="18" rx="4" />
      {lines.map(([x, w], i) => {
        const y = 16 + i * 20
        return (
          <g key={i}>
            <path className="sv-faint" d={`M12 ${y + 3}h6`} />
            {i === 2 ? (
              <>
                <rect className="sv-old" x={x} y={y} width={w} height="6" rx="3" />
                <rect className="sv-new" x={x} y={y} width={w - 34} height="6" rx="3" />
              </>
            ) : (
              <rect className="sv-code" x={x} y={y} width={w} height="6" rx="3" />
            )}
            <path className="sv-check" d={`M208 ${y + 3}l4 4 8-8`} style={d(i * 0.62)} />
          </g>
        )
      })}
    </>
  )
}

/** Learning relentlessly: six medals along a rising line, lighting one by one. */
function Medals() {
  const pts: [number, number][] = [
    [22, 112],
    [62, 96],
    [102, 80],
    [142, 62],
    [182, 44],
    [220, 24],
  ]
  return (
    <>
      <Orb id="sv-orb-medal" />
      <path className="sv-faint" d={`M${pts.map(([x, y]) => `${x} ${y}`).join(" L")}`} strokeDasharray="3 5" />
      {pts.map(([x, y], i) => (
        <g key={x}>
          <path className="sv-faint" d={`M${x - 4} ${y + 8}l-3 9M${x + 4} ${y + 8}l3 9`} />
          <circle className="sv-node" cx={x} cy={y} r="10" />
          <circle className="sv-medal" cx={x} cy={y} r="10" fill="url(#sv-orb-medal)" style={d(i * 0.5)} />
          <circle className="sv-faint" cx={x} cy={y} r="5" />
        </g>
      ))}
    </>
  )
}

const VISUALS: Record<string, () => React.JSX.Element> = {
  team: Team,
  architecture: Architecture,
  pipeline: Pipeline,
  cost: Cost,
  review: Review,
  medals: Medals,
}

export default function SkillVisual({ kind, className }: { kind: string; className?: string }) {
  const Visual = VISUALS[kind]
  if (!Visual) return null
  return (
    <svg viewBox="0 0 240 140" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`sv ${className ?? ""}`}>
      <Visual />
    </svg>
  )
}
