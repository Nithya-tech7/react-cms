import { useRef, type ChangeEvent } from 'react'
import { Button } from '@/components/ui/button'
import { useUploadMedia } from './api'
import type { Media } from './types'

type UploadButtonProps = {
  onUploaded?: (media: Media) => void
  label?: string
}

// A button that opens the file chooser and uploads the picked image
export default function UploadButton({ onUploaded, label = 'Upload image' }: UploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadMedia()

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = '' // lets you pick the same file again later
    if (!file) return
    upload.mutate({ file }, { onSuccess: (media) => onUploaded?.(media) })
  }

  return (
    <div className="flex flex-col gap-1">
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={handleChange} />
      <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={upload.isPending}>
        {upload.isPending ? 'Uploading…' : label}
      </Button>
      {upload.error && <p className="text-sm text-destructive">{upload.error.message}</p>}
    </div>
  )
}