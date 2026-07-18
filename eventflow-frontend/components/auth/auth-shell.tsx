import type { ReactNode } from 'react'
import { Sparkles, CalendarCheck, QrCode, ShieldCheck } from 'lucide-react'
import { Logo } from '@/components/logo'

const highlights = [
  { icon: CalendarCheck, text: 'Register for events in one tap' },
  { icon: QrCode, text: 'Seamless QR-based attendance' },
  { icon: ShieldCheck, text: 'Verified, admin-approved organizers' },
]

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-stretch bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[-5%] top-[-10%] size-[420px] rounded-full bg-primary/20 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-5%] size-[420px] rounded-full bg-accent/20 blur-[130px]" />
      </div>

      {/* Branding panel */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-border/60 bg-card/30 p-12 lg:flex">
        <Logo />
        <div className="max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-border glass px-4 py-1.5 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            Campus events, reimagined
          </span>
          <h2 className="mt-6 text-balance text-4xl font-bold leading-tight tracking-tight">
            Your campus, <span className="text-gradient">all in one flow</span>
          </h2>
          <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
            Join thousands of students and organizers running unforgettable events with EventFlow.
          </p>

          <ul className="mt-8 flex flex-col gap-4">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-foreground/90">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Icon className="size-4.5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-muted-foreground">© 2026 EventFlow. Built for campuses.</p>
      </aside>

      {/* Form panel */}
      <section className="flex w-full flex-col items-center justify-center px-4 py-12 sm:px-8 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </section>
    </main>
  )
}
