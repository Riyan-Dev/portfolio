import Link from "next/link"
import LiveClock from "./LiveClock"
import { profile } from "@/lib/content"

export default function Header({ home = true }: { home?: boolean }) {
  const p = home ? "" : "/"
  return (
    <header className="container-site relative z-10 flex flex-wrap items-center justify-between gap-4 py-6">
      <Link href="/" className="flex flex-col gap-0.5" aria-label={`${profile.name}, home`}>
        <span className="text-[17px] font-semibold tracking-[-0.01em]">{profile.name}</span>
        <span className="label-mono text-[10px] text-muted">{profile.title}</span>
      </Link>
      <LiveClock />
      <nav aria-label="Main" className="flex flex-wrap items-center gap-1 text-sm font-medium">
        <Link href={`${p}#work`} className="hidden rounded-full px-3 py-3 sm:inline-block transition-colors duration-200 ease-ui hover:text-accent">
          Work
        </Link>
        <Link href={`${p}#log`} className="hidden rounded-full px-3 py-3 sm:inline-block transition-colors duration-200 ease-ui hover:text-accent">
          Experience
        </Link>
        <Link
          href={`${p}#ask`}
          className="ml-1 flex items-center gap-2 rounded-full border border-ink/40 px-[18px] py-[11px] transition-colors duration-200 ease-ui hover:border-ink"
        >
          <span aria-hidden className="size-[7px] rounded-full bg-orb-pink" />
          Ask
        </Link>
        <a
          href={profile.calendly}
          className="ml-1 rounded-full bg-orb px-5 py-3 font-semibold"
        >
          Book a call
        </a>
      </nav>
    </header>
  )
}
