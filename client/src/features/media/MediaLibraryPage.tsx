import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/features/auth/useAuth'
import { formatDate } from '@/lib/format'
import { thumbnailUrl, useDeleteMedia, useMediaList, useUpdateMedia } from './api'
import type { Media } from './types'
import UploadButton from './UploadButton'

export default function MediaLibraryPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading, isError, error } = useMediaList(page)
  const deleteMedia = useDeleteMedia()

  const handleDelete = (media: Media) => {
    if (window.confirm('Delete this image? It will also be removed from any product or post using it.')) {
      deleteMedia.mutate(media.id)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Media</h1>
          <p className="text-sm text-muted-foreground">JPG, PNG, WebP, GIF or AVIF, up to 5 MB each.</p>
        </div>
        <UploadButton />
      </div>

      {isError && <p className="text-destructive">{error.message}</p>}
      {deleteMedia.error && <p className="text-destructive">{deleteMedia.error.message}</p>}
      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {data?.items.length === 0 && <p className="text-muted-foreground">No images yet. Upload your first one.</p>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {data?.items.map((media) => (
          <MediaCard key={media.id} media={media} onDelete={() => handleDelete(media)} />
        ))}
      </div>

      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm">
          <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
            Previous
          </Button>
          Page {page} of {data.meta.totalPages}
          <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= data.meta.totalPages}>
            Next
          </Button>
        </div>
      )}
    </div>
  )
}

function MediaCard({ media, onDelete }: { media: Media; onDelete: () => void }) {
  const { user } = useAuth()
  const [altText, setAltText] = useState(media.altText ?? '')
  const updateMedia = useUpdateMedia()
  const canEdit = user?.role !== 'AUTHOR' || media.uploadedBy?.id === user.id
  const changed = altText !== (media.altText ?? '')

  return (
    <div className="flex flex-col gap-2 rounded-md border p-2">
      <a href={media.url} target="_blank" rel="noreferrer">
        <img src={thumbnailUrl(media.url, 400)} alt={media.altText ?? ''} className="aspect-square w-full rounded object-cover" />
      </a>
      <Input
        value={altText}
        onChange={(event) => setAltText(event.target.value)}
        placeholder="Describe the image (alt text)"
        disabled={!canEdit}
        aria-label="Alt text"
      />
      <p className="text-xs text-muted-foreground">
        {media.width}×{media.height} · {media.uploadedBy?.name} · {formatDate(media.createdAt)}
      </p>
      {canEdit && (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={!changed || updateMedia.isPending} onClick={() => updateMedia.mutate({ id: media.id, altText })}>
            {updateMedia.isPending ? 'Saving…' : 'Save alt'}
          </Button>
          <Button size="sm" variant="destructive" onClick={onDelete}>
            Delete
          </Button>
        </div>
      )}
    </div>
  )
}