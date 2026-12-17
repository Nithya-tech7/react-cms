import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { thumbnailUrl, useMediaList } from './api'
import type { Media } from './types'
import UploadButton from './UploadButton'

type MediaPickerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  multiple?: boolean
  onSelect: (media: Media[]) => void
}

// A pop-up showing the media library. Click images to select, or upload a new one.
export default function MediaPicker({ open, onOpenChange, multiple = false, onSelect }: MediaPickerProps) {
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Media[]>([])
  const { data, isLoading } = useMediaList(page)

  const toggle = (media: Media) => {
    if (!multiple) {
      setSelected([media])
      return
    }
    setSelected((current) =>
      current.some((item) => item.id === media.id) ? current.filter((item) => item.id !== media.id) : [...current, media],
    )
  }

  const close = (isOpen: boolean) => {
    if (!isOpen) setSelected([])
    onOpenChange(isOpen)
  }

  const confirm = () => {
    onSelect(selected)
    close(false)
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{multiple ? 'Choose images' : 'Choose an image'}</DialogTitle>
          <DialogDescription>Pick from the media library or upload a new image (max 5 MB).</DialogDescription>
        </DialogHeader>

        <UploadButton onUploaded={(media) => (multiple ? setSelected((s) => [...s, media]) : setSelected([media]))} />

        <div className="grid max-h-[50vh] grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
          {isLoading && <p className="col-span-full text-sm text-muted-foreground">Loading…</p>}
          {data?.items.length === 0 && <p className="col-span-full text-sm text-muted-foreground">No images yet. Upload one above.</p>}
          {data?.items.map((media) => {
            const order = selected.findIndex((item) => item.id === media.id)
            return (
              <button
                key={media.id}
                type="button"
                onClick={() => toggle(media)}
                className={cn(
                  'relative aspect-square overflow-hidden rounded-md border-2',
                  order >= 0 ? 'border-brand' : 'border-transparent hover:border-muted-foreground/40',
                )}
              >
                <img src={thumbnailUrl(media.url)} alt={media.altText ?? ''} className="size-full object-cover" />
                {order >= 0 && (
                  <span className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-brand text-xs font-semibold text-brand-foreground">
                    {multiple ? order + 1 : '✓'}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {data && data.meta.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 text-sm">
            <Button type="button" variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
              Previous
            </Button>
            Page {page} of {data.meta.totalPages}
            <Button type="button" variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= data.meta.totalPages}>
              Next
            </Button>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={confirm} disabled={selected.length === 0}>
            {multiple ? `Add ${selected.length || ''} image${selected.length === 1 ? '' : 's'}` : 'Use this image'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}