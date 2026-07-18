'use client'

import { useState, type ReactNode } from 'react'
import { Bell, LogOut, Menu, Search, X, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/auth-context'

export interface NavItem {
  key: string
  label: string
  icon: LucideIcon
}

interface DashboardShellProps {
  roleLabel: string
  nav: NavItem[]
  sections: Record<string, ReactNode>
  user: {
    name: string
    email: string
    initials: string
  }
  /** Optional controlled active tab - lets a parent page switch tabs programmatically */
  active?: string
  onActiveChange?: (key: string) => void
}

export function DashboardShell({
  roleLabel,
  nav,
  sections,
  user,
  active: activeProp,
  onActiveChange,
}: DashboardShellProps) {
  const [internalActive, setInternalActive] = useState(nav[0].key)
  const active = activeProp ?? internalActive
  const setActive = onActiveChange ?? setInternalActive
  const [open, setOpen] = useState(false)
  const { logout } = useAuth()

  const activeItem = nav.find((n) => n.key === active) ?? nav[0]

  const NavList = () => (
    <nav className="flex flex-col gap-1">
      {nav.map((item) => {
        const isActive = item.key === active
        const Icon = item.icon

        return (
          <button
            key={item.key}
            onClick={() => {
              setActive(item.key)
              setOpen(false)
            }}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
              isActive
                ? 'bg-gradient-brand text-primary-foreground glow-soft'
                : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
            )}
          >
            <Icon className="size-4.5" />
            {item.label}
          </button>
        )
      })}
    </nav>
  )

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-4 lg:flex">
        <div className="px-2 py-2">
          <Logo />
        </div>

        <span className="mt-4 mb-2 px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {roleLabel}
        </span>

        <NavList />

        <div className="mt-auto flex flex-col gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-gradient-brand text-sm font-semibold text-primary-foreground">
              {user.initials}
            </span>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            className="justify-start gap-3 text-muted-foreground"
            onClick={logout}
          >
            <LogOut className="size-4.5" />
            Log out
          </Button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col border-r border-sidebar-border bg-sidebar p-4">
            <div className="mb-4 flex items-center justify-between px-2">
              <Logo />

              <Button
                variant="ghost"
                size="icon"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <X className="size-5" />
              </Button>
            </div>

            <span className="mb-2 px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {roleLabel}
            </span>

            <NavList />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" />
          </Button>

          <h1 className="text-lg font-semibold">{activeItem.label}</h1>

          <div className="ml-auto flex items-center gap-2">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <input
                placeholder="Search..."
                className="h-9 w-52 rounded-xl border border-border bg-background/40 pl-9 pr-3 text-sm outline-none focus-visible:border-primary/60 focus-visible:ring-4 focus-visible:ring-primary/20"
              />
            </div>

            <Button
              variant="outline"
              size="icon"
              className="relative"
              aria-label="Notifications"
            >
              <Bell className="size-4.5" />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" />
            </Button>

            <span className="flex size-9 items-center justify-center rounded-full bg-gradient-brand text-sm font-semibold text-primary-foreground">
              {user.initials}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {sections[active]}
        </main>
      </div>
    </div>
  )
}