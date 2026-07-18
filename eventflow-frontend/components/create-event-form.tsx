'use client'

import { useState } from 'react'
import { ImagePlus, Rocket, Tag, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { eventCategories } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { api, ApiError } from '@/lib/api'
import type { ApiEvent } from '@/lib/api-types'

// Formats a yyyy-mm-dd input value into the display string the UI uses elsewhere, e.g. "Aug 22, 2026"
function formatDisplayDate(isoDate: string) {
  const d = new Date(`${isoDate}T00:00:00`)
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
}

// Formats a 24h "HH:MM" input value into "9:00 AM" style
function formatDisplayTime(time24: string) {
  const [h, m] = time24.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

interface CreateEventFormProps {
  onCreated?: (event: ApiEvent) => void
  /** Pass an existing event to switch the form into "edit" mode */
  initialEvent?: ApiEvent
}

export function CreateEventForm({ onCreated, initialEvent }: CreateEventFormProps) {
  const isEditing = Boolean(initialEvent)

  const [category, setCategory] = useState(initialEvent?.category || eventCategories[0])
  const [title, setTitle] = useState(initialEvent?.title || '')
  const [description, setDescription] = useState(initialEvent?.description || '')
  const [venue, setVenue] = useState(initialEvent?.venue || '')
  const [maxParticipants, setMaxParticipants] = useState(initialEvent?.seatsTotal?.toString() || '')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [bannerFile, setBannerFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!title || !description || !venue || !maxParticipants || (!isEditing && (!date || !time))) {
      setError('Please fill in all required fields')
      return
    }

    setSubmitting(true)
    try {
      let image: string | undefined
      if (bannerFile) {
        image = await fileToDataUrl(bannerFile)
      }

      const payload: Record<string, unknown> = {
        title,
        description,
        venue,
        category,
        maxParticipants: Number(maxParticipants),
      }
      if (image) payload.image = image
      if (date && time) {
        payload.date = formatDisplayDate(date)
        payload.time = formatDisplayTime(time)
        payload.startsAt = new Date(`${date}T${time}:00`).toISOString()
      }

      const savedEvent = isEditing
        ? await api.put<ApiEvent>(`/events/${initialEvent!.id}`, payload)
        : await api.post<ApiEvent>('/events', payload)

      setSuccess(isEditing ? 'Event updated successfully' : 'Event published successfully')
      if (!isEditing) {
        setTitle('')
        setDescription('')
        setVenue('')
        setMaxParticipants('')
        setDate('')
        setTime('')
        setBannerFile(null)
        setCategory(eventCategories[0])
      }
      onCreated?.(savedEvent)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      {/* Banner upload */}
      <div className="flex flex-col gap-2">
        <Label>Event banner</Label>
        <label className="group flex aspect-[16/6] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-background/40 text-center transition-colors hover:border-primary/50 hover:bg-primary/5">
          <span className="flex size-12 items-center justify-center rounded-xl bg-primary/12 text-primary transition-colors group-hover:bg-gradient-brand group-hover:text-primary-foreground">
            <ImagePlus className="size-6" />
          </span>
          <span className="text-sm font-medium">
            {bannerFile ? bannerFile.name : 'Click to upload banner'}
          </span>
          <span className="text-xs text-muted-foreground">PNG or JPG up to 5MB · 1600×600 recommended</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
          />
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Event title</Label>
        <Input id="title" placeholder="e.g. HackNova 2026" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="desc">Description</Label>
        <Textarea
          id="desc"
          rows={4}
          placeholder="Tell students what makes this event special..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="venue">Venue</Label>
          <Input id="venue" placeholder="e.g. Innovation Hall, Block C" value={venue} onChange={(e) => setVenue(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="max">Maximum participants</Label>
          <Input
            id="max"
            type="number"
            min={1}
            placeholder="e.g. 300"
            value={maxParticipants}
            onChange={(e) => setMaxParticipants(e.target.value)}
          />
        </div>
      </div>

      {/* Category */}
      <div className="flex flex-col gap-2">
        <Label className="gap-1.5">
          <Tag className="size-4 text-primary" /> Category
        </Label>
        <div className="flex flex-wrap gap-2">
          {eventCategories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm transition-all',
                category === c
                  ? 'border-primary/60 bg-primary/15 text-primary'
                  : 'border-border bg-background/40 text-muted-foreground hover:text-foreground',
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="date">Event date {isEditing && '(leave blank to keep current)'}</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="time">Start time {isEditing && '(leave blank to keep current)'}</Label>
          <Input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
          {success}
        </p>
      )}

      <div className="flex flex-col gap-3 border-t border-border/60 pt-6 sm:flex-row sm:justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="h-11 gap-2 bg-gradient-brand text-primary-foreground glow-primary disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" /> {isEditing ? 'Saving...' : 'Publishing...'}
            </>
          ) : (
            <>
              <Rocket className="size-4" /> {isEditing ? 'Save changes' : 'Publish event'}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
