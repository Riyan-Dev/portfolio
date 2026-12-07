/** The one serif-italic accent word per headline, filled with the orb's colours. */
export default function Accent({ children }: { children: React.ReactNode }) {
  return <span className="text-orb font-serif font-normal italic tracking-[-0.02em]">{children}</span>
}
