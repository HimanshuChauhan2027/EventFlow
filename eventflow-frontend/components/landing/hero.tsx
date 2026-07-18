'use client'

import Link from 'next/link'
import { ArrowRight, Sparkles, CalendarCheck, Users, QrCode } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/button'

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* glow backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-10%] size-[520px] -translate-x-1/2 rounded-full bg-primary/25 blur-[120px]" />
        <div className="absolute right-[10%] top-[20%] size-[360px] rounded-full bg-accent/20 blur-[120px]" />
      </div>

      <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
        <span className="inline-flex items-center gap-2 rounded-full border border-border glass px-4 py-1.5 text-xs text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" />
          The operating system for campus events
        </span>

        <h1 className="mt-6 max-w-3xl text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
          Where campus events <span className="text-gradient">come to life</span>
        </h1>

        <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Discover, host, and manage every event on campus. From hackathons to concerts — EventFlow
          brings students, organizers, and admins together in one beautiful place.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <ButtonLink
            size="lg"
            className="h-11 gap-2 bg-gradient-brand px-6 text-primary-foreground glow-primary"
            href="/signup"
          >
            Get started free <ArrowRight className="size-4" />
          </ButtonLink>
          <ButtonLink size="lg" variant="outline" className="h-11 px-6" href="#events">
            Explore events
          </ButtonLink>
        </div>

        <div className="mt-14 grid w-full max-w-2xl grid-cols-3 gap-3 sm:gap-4">
          {[
            { icon: CalendarCheck, stat: '500+', label: 'Events hosted' },
            { icon: Users, stat: '9.8k', label: 'Active students' },
            { icon: QrCode, stat: '86%', label: 'Check-in rate' },
          ].map(({ icon: Icon, stat, label }) => (
            <div key={label} className="flex flex-col items-center gap-1 rounded-2xl border border-border glass p-4">
              <Icon className="size-5 text-primary" />
              <span className="text-xl font-bold sm:text-2xl">{stat}</span>
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
