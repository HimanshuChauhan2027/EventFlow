import { steps } from '@/lib/mock-data'

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-20 border-y border-border/60 bg-card/30">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">How EventFlow works</h2>
          <p className="mt-3 text-pretty text-muted-foreground">Four simple steps from sign up to standing ovation.</p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.step} className="relative rounded-2xl border border-border glass p-6">
              <span className="font-mono text-4xl font-bold text-gradient">{s.step}</span>
              <h3 className="mt-3 text-base font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className="absolute right-[-10px] top-1/2 hidden size-5 -translate-y-1/2 rounded-full bg-gradient-brand lg:block"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
