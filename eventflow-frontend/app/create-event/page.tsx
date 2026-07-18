import { ArrowLeft } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import { CreateEventForm } from '@/components/create-event-form'
import { RequireAuth } from '@/components/require-auth'

export default function CreateEventPage() {
  return (
    <RequireAuth role="organizer">
      <main className="min-h-screen bg-background">
        <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
            <Logo />
            <ButtonLink variant="ghost" className="gap-2" href="/dashboard/organizer">
              <ArrowLeft className="size-4" /> Dashboard
            </ButtonLink>
          </div>
        </header>

        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <div className="mb-8">
            <h1 className="text-balance text-3xl font-bold tracking-tight">Create a new event</h1>
            <p className="mt-2 text-muted-foreground">Fill in the details below to publish your event to campus.</p>
          </div>
          <CreateEventForm />
        </div>
      </main>
    </RequireAuth>
  )
}
