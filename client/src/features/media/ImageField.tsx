import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { thumbnailUrl } from './api'
import MediaPicker from './MediaPicker'
import type { Media } from './types'

type ImageFieldProps = {
  value: Media | null
  onChange: (media: Media | null) => void
}

// One image, e.g. a post's featured image
export function ImageField({ value, onChange }: ImageFieldProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-3">
      {value ? (
        <img src={thumbnailUrl(value.url, 600)} alt={value.altText ?? ''} className="aspect-video w-full rounded-md border object-cover" />
      ) : (
        <div className="flex aspect-video w-full items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
          No image selected
        </div>
      )}
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          {value ? 'Change image' : 'Choose image'}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
            Remove
          </Button>
        )}
      </div>
      <MediaPicker open={open} onOpenChange={setOpen} onSelect={(media) => onChange(media[0] ?? null)} />
    </div>
  )
}

type ImageListFieldProps = {
  value: Media[]
  onChange: (media: Media[]) => void
  max?: number
}

// Several images in order, e.g. a product gallery. The first one is the main image.
export function ImageListField({ value, onChange, max = 10 }: ImageListFieldProps) {
  const [open, setOpen] = useState(false)

  const move = (index: number, direction: -1 | 1) => {
    const next = [...value]
    const target = index + direction
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  const add = (picked: Media[]) => {
    const existingIds = new Set(value.map((media) => media.id))
    onChange([...value, ...picked.filter((media) => !existingIds.has(media.id))].slice(0, max))
  }

  return (
    <div className="flex flex-col gap-3">
      {value.length === 0 && <p className="text-sm text-muted-foreground">No images yet.</p>}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((media, index) => (
          <div key={media.id} className="flex flex-col gap-1">
            <div className="relative">
              <img src={thumbnailUrl(media.url)} alt={media.altText ?? ''} className="aspect-square w-full rounded-md border object-cover" />
              {index === 0 && (
                <span className="absolute top-1 left-1 rounded bg-brand px-1.5 text-xs text-brand-foreground">Main</span>
              )}
            </div>
            <div className="flex justify-between text-xs">
              <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="px-1 disabled:opacity-30" title="Move left">
                ←
              </button>
              <button type="button" onClick={() => onChange(value.filter((item) => item.id !== media.id))} className="px-1 text-destructive">
                Remove
              </button>
              <button type="button" disabled={index === value.length - 1} onClick={() => move(index, 1)} className="px-1 disabled:opacity-30" title="Move right">
                →
              </button>
            </div>
          </div>
        ))}
      </div>
      <div>
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)} disabled={value.length >= max}>
          Add images
        </Button>
      </div>
      <MediaPicker open={open} onOpenChange={setOpen} multiple onSelect={add} />
    </div>
  )
}