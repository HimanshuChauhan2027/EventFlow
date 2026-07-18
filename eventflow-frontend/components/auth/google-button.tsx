import { Button } from '@/components/ui/button'

export function GoogleButton({ label = 'Continue with Google' }: { label?: string }) {
  return (
    <Button type="button" variant="outline" size="lg" className="h-11 w-full gap-3">
      <svg className="size-4.5" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.5c-.24 1.42-1.66 4.17-5.5 4.17-3.31 0-6.02-2.74-6.02-6.12S8.69 5.9 12 5.9c1.88 0 3.15.8 3.87 1.49l2.64-2.55C16.9 3.26 14.66 2.3 12 2.3 6.98 2.3 2.9 6.38 2.9 11.4S6.98 20.5 12 20.5c5.79 0 9.62-4.07 9.62-9.8 0-.66-.07-1.16-.16-1.66H12z"
        />
      </svg>
      {label}
    </Button>
  )
}
