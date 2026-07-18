'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, GraduationCap, Megaphone, Info, Check, Loader2, CheckCircle2 } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { GoogleButton } from '@/components/auth/google-button'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { useAuth, ApiError } from '@/lib/auth-context'

type Role = 'student' | 'organizer'

const roles: { value: Role; label: string; desc: string; icon: typeof GraduationCap }[] = [
  { value: 'student', label: 'Student', desc: 'Discover & join events', icon: GraduationCap },
  { value: 'organizer', label: 'Organizer', desc: 'Create & host events', icon: Megaphone },
]

export default function SignupPage() {
  const router = useRouter()
  const { register, logout } = useAuth()

  const [role, setRole] = useState<Role>('student')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [pendingMessage, setPendingMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }

    setSubmitting(true)
    try {
      const user = await register({ name, email, password, role })

      if (role === 'organizer') {
        // Organizer accounts need admin approval before they can log in,
        // so we don't keep them "logged in" yet - send them to /login instead.
        logout()
        setPendingMessage('Your organizer account was created and is pending admin approval. You will be able to log in once approved.')
      } else {
        router.push('/dashboard/student')
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (pendingMessage) {
    return (
      <AuthShell>
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary">
            <CheckCircle2 className="size-7" />
          </span>
          <h1 className="text-2xl font-bold tracking-tight">Account created</h1>
          <p className="text-sm text-muted-foreground">{pendingMessage}</p>
          <Link href="/login" className="mt-2 font-medium text-primary hover:underline">
            Back to login
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Create your account</h1>
        <p className="text-sm text-muted-foreground">Join EventFlow with your college email.</p>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <GoogleButton label="Sign up with Google" />

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or sign up with email
          <span className="h-px flex-1 bg-border" />
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              placeholder="Alex Johnson"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="email">College email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@college.edu"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="confirm">Confirm password</Label>
              <Input
                id="confirm"
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Select your role</Label>
            <div className="grid grid-cols-2 gap-3">
              {roles.map((r) => {
                const active = role === r.value
                return (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    aria-pressed={active}
                    className={cn(
                      'relative flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-all',
                      active
                        ? 'border-primary/60 bg-primary/10 glow-soft'
                        : 'border-border glass hover:border-primary/30',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-9 items-center justify-center rounded-lg',
                        active ? 'bg-gradient-brand text-primary-foreground' : 'bg-secondary text-muted-foreground',
                      )}
                    >
                      <r.icon className="size-4.5" />
                    </span>
                    <span className="text-sm font-semibold">{r.label}</span>
                    <span className="text-xs text-muted-foreground">{r.desc}</span>
                    {active && (
                      <span className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {role === 'organizer' && (
            <div className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/10 p-3.5 text-sm text-foreground/90">
              <Info className="mt-0.5 size-4.5 shrink-0 text-accent" />
              <p>Your organizer account will become active after admin approval.</p>
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="mt-1 h-11 gap-2 bg-gradient-brand text-primary-foreground glow-primary disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Creating account...
              </>
            ) : (
              <>
                Create account <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
