'use client'

import { useEffect, useState } from 'react'

function diff(target: number) {
  const now = Date.now()
  const total = Math.max(0, target - now)
  const days = Math.floor(total / (1000 * 60 * 60 * 24))
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((total / (1000 * 60)) % 60)
  const seconds = Math.floor((total / 1000) % 60)
  return { days, hours, minutes, seconds }
}

export function Countdown({ startsAt }: { startsAt: string }) {
  const target = new Date(startsAt).getTime()
  const [time, setTime] = useState(() => diff(target))

  useEffect(() => {
    const id = setInterval(() => setTime(diff(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  const units = [
    { label: 'Days', value: time.days },
    { label: 'Hours', value: time.hours },
    { label: 'Mins', value: time.minutes },
    { label: 'Secs', value: time.seconds },
  ]

  return (
    <div className="grid grid-cols-4 gap-2">
      {units.map((u) => (
        <div key={u.label} className="flex flex-col items-center rounded-xl border border-border bg-background/40 py-3">
          <span className="font-mono text-2xl font-bold tabular-nums text-gradient">
            {String(u.value).padStart(2, '0')}
          </span>
          <span className="mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">{u.label}</span>
        </div>
      ))}
    </div>
  )
}
