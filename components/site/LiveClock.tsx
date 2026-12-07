"use client"

import { useEffect, useState } from "react"

const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Karachi" })

/** "ISLAMABAD 22:28 PKT". Renders without the time on the server to avoid a hydration mismatch. */
export default function LiveClock() {
  const [time, setTime] = useState<string | null>(null)
  useEffect(() => {
    const update = () => setTime(fmt.format(new Date()))
    update()
    const id = window.setInterval(update, 15_000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <p className="label-mono hidden text-muted md:block">
      Islamabad{" "}
      <time suppressHydrationWarning className="tabular-nums">
        {time ?? "--:--"}
      </time>{" "}
      PKT · Open to select work
    </p>
  )
}
