import { Link } from 'react-router'
import GlassesArt from '@/components/GlassesArt'
import { productImageUrl } from '@/features/media/api'
import { formatPrice } from '@/lib/format'
import type { PublicProduct } from './types'

export default function ProductCard({ product }: { product: PublicProduct }) {
  const [main, hover] = product.images
  const discount =
    product.salePrice && Math.round((1 - Number(product.salePrice) / Number(product.price)) * 100)

  return (
    <Link
      to={`/shop/${product.slug}`}
      className="group flex flex-col items-center border border-neutral-200 bg-white p-6 text-center transition hover:shadow-xl"
    >
      <div className="relative mb-6 flex aspect-[4/3] w-full items-center justify-center overflow-hidden">
        {main ? (
          <>
            <img
              src={productImageUrl(main.media.url, 500)}
              alt={main.media.altText ?? product.name}
              loading="lazy"
              className="size-full object-contain transition duration-300 group-hover:scale-105"
            />
            {/* Second image fades in on hover, like the demo */}
            {hover && (
              <img
                src={productImageUrl(main.media.url, 500)}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-contain opacity-0 transition duration-300 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <GlassesArt shape={product.frameShape} className="w-4/5 transition duration-300 group-hover:scale-105" />
        )}
        {discount ? (
          <span className="absolute top-0 left-0 rounded-full bg-brand px-2 py-1 text-xs font-medium text-white">
            -{discount}%
          </span>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">{product.category?.name ?? product.brand ?? 'Eyewear'}</p>
      <h3 className="mt-1 font-sans text-base font-medium group-hover:text-brand">{product.name}</h3>
      <p className="mt-2 text-sm">
        {product.salePrice ? (
          <>
            <span className="mr-2 text-muted-foreground line-through">{formatPrice(product.price)}</span>
            <span className="font-semibold text-brand">{formatPrice(product.salePrice)}</span>
          </>
        ) : (
          <span className="font-semibold text-brand">{formatPrice(product.price)}</span>
        )}
      </p>
    </Link>
  )
}