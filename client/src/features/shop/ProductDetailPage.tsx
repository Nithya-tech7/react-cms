import { Mail, Phone } from 'lucide-react'
import { useParams } from 'react-router'
import PageBanner from '@/components/PageBanner'
import SectionTitle from '@/components/SectionTitle'
import { usePublicProduct } from '@/features/public/api'
import ProductCard from '@/features/public/ProductCard'
import { formatPrice } from '@/lib/format'
import { site } from '@/lib/site'
import NotFoundPage from '@/pages/NotFoundPage'
import ProductGallery from './ProductGallery'

const genderLabels = { MEN: 'Men', WOMEN: 'Women', UNISEX: 'Unisex', KIDS: 'Kids' }

export default function ProductDetailPage() {
  const { slug = '' } = useParams()
  const { data, isLoading, isError } = usePublicProduct(slug)

  if (isLoading) return <p className="container py-24 text-muted-foreground">Loading…</p>
  if (isError || !data) return <NotFoundPage />

  const { product, related } = data
  const discount = product.salePrice && Math.round((1 - Number(product.salePrice) / Number(product.price)) * 100)

  // Opens the visitor's email app with the subject and message filled in
  const enquiryLink = `mailto:${site.email}?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}&body=${encodeURIComponent(
    `Hi ${site.name},\n\nI'd like to know more about ${product.name}${product.sku ? ` (SKU ${product.sku})` : ''}.\n\nThanks`,
  )}`

  const details = [
    ['Category', product.category?.name],
    ['Brand', product.brand],
    ['Frame shape', product.frameShape],
    ['Frame colour', product.frameColor],
    ['For', genderLabels[product.gender]],
    ['SKU', product.sku],
  ].filter((row): row is [string, string] => Boolean(row[1]))

  return (
    <>
      <title>{`${product.metaTitle || product.name} | Optica`}</title>
      {product.metaDescription && <meta name="description" content={product.metaDescription} />}
      {product.canonicalUrl && <link rel="canonical" href={product.canonicalUrl} />}

      <PageBanner
        title={product.name}
        crumbs={[
          { label: 'Shop', to: '/shop' },
          ...(product.category ? [{ label: product.category.name, to: `/shop?category=${product.category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="container grid gap-12 py-14 md:grid-cols-2">
        <ProductGallery product={product} />

        <div className="flex flex-col gap-5">
          {product.category && <p className="text-sm text-teal">{product.category.name}</p>}
          <h2 className="text-3xl font-medium">{product.name}</h2>
          <p className="flex items-center gap-3 text-2xl">
            <span className="font-semibold text-brand">{formatPrice(product.salePrice ?? product.price)}</span>
            {product.salePrice && (
              <>
                <span className="text-lg text-muted-foreground line-through">{formatPrice(product.price)}</span>
                <span className="rounded-full bg-brand px-2 py-0.5 text-xs text-white">-{discount}%</span>
              </>
            )}
          </p>
          {product.description && (
            <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{product.description}</p>
          )}

          <div className="flex flex-wrap gap-3">
            <a href={enquiryLink} className="flex items-center gap-2 bg-brand px-8 py-3 font-medium text-white hover:bg-brand/90">
              <Mail className="size-4" /> Enquire now
            </a>
            <a
              href={`tel:${site.phone.replace(/\s/g, '')}`}
              className="flex items-center gap-2 border-2 border-ink px-6 py-3 font-medium text-ink hover:bg-ink hover:text-white"
            >
              <Phone className="size-4" /> {site.phone}
            </a>
          </div>
          <p className="text-sm text-muted-foreground">Try it on in store, or ask us about lenses and prescriptions.</p>

          {details.length > 0 && (
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 border-t pt-5 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="container pb-16">
          <SectionTitle>You may also like</SectionTitle>
          <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}