import { useState } from 'react'
import GlassesArt from '@/components/GlassesArt'
import { productImageUrl } from '@/features/media/api'
import type { PublicProduct } from '@/features/public/types'
import { cn } from '@/lib/utils'

// Big image with clickable thumbnails underneath
export default function ProductGallery({ product }: { product: PublicProduct }) {
  const [selected, setSelected] = useState(0)
  const images = product.images
  const current = images[selected] ?? images[0]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex aspect-square items-center justify-center border bg-white p-8">
        {current ? (
          <img
            src={productImageUrl(current.media.url, 900)}
            alt={current.media.altText ?? product.name}
            className="size-full object-contain"
          />
        ) : (
          <GlassesArt shape={product.frameShape} className="w-4/5" />
        )}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((image, index) => (
            <button
              key={image.mediaId}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Show image ${index + 1}`}
              className={cn('aspect-square border bg-white p-2', index === selected ? 'border-brand' : 'hover:border-ink/40')}
            >
              <img src={productImageUrl(image.media.url, 200)} alt="" className="size-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}