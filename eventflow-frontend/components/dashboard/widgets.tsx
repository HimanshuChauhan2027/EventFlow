import type { ReactNode } from 'react'
import { TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StatGrid({ stats }: { stats: { label: string; value: string; hint: string }[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-2xl border border-border glass p-5">
          <p className="text-sm text-muted-foreground">{s.label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{s.value}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="size-3.5 text-emerald-400" />
            {s.hint}
          </p>
        </div>
      ))}
    </div>
  )
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('rounded-2xl border border-border glass', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
        <h3 className="font-semibold">{title}</h3>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

export function DataTable({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            {headers.map((h) => (
              <th key={h} className="pb-3 pr-4 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
