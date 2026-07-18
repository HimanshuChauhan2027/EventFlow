import { CalendarCheck, QrCode, BarChart3, ShieldCheck, Bell, Award, type LucideIcon } from 'lucide-react'
import { features } from '@/lib/mock-data'

const iconMap: Record<string, LucideIcon> = {
  CalendarCheck,
  QrCode,
  BarChart3,
  ShieldCheck,
  Bell,
  Award,
}

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          Everything you need to run great events
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground">
          A premium toolkit built for the way campuses actually work.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => {
          const Icon = iconMap[f.icon]
          return (
            <div
              key={f.title}
              className="group rounded-2xl border border-border glass p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/12 text-primary transition-colors group-hover:bg-gradient-brand group-hover:text-primary-foreground">
                {Icon ? <Icon className="size-5" /> : null}
              </span>
              <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
