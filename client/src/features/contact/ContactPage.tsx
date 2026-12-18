import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import GlassesArt from '@/components/GlassesArt'
import PageBanner from '@/components/PageBanner'
import Seo from '@/components/Seo'
import { thumbnailUrl } from '@/features/media/api'
import { usePublicProduct } from '@/features/public/api'
import { formatPrice } from '@/lib/format'
import { site } from '@/lib/site'
import EnquiryForm from './EnquiryForm'

// The product the visitor is asking about (/contact?product=classic-round-frame)
function ProductSummary({ slug }: { slug: string }) {
  const { data } = usePublicProduct(slug)
  if (!data) return null
  const { product } = data
  const image = product.images[0]

  return (
    <Link to={`/shop/${product.slug}`} className="mb-6 flex items-center gap-4 rounded border bg-neutral-50 p-4 hover:border-brand">
      <div className="flex size-16 shrink-0 items-center justify-center bg-white">
        {image ? (
          <img src={thumbnailUrl(image.media.url, 128)} alt="" className="size-full object-contain" />
        ) : (
          <GlassesArt shape={product.frameShape} className="w-full" />
        )}
      </div>
      <div>
        <p className="text-xs text-muted-foreground">You're asking about</p>
        <p className="font-medium">{product.name}</p>
        <p className="text-sm text-brand">{formatPrice(product.salePrice ?? product.price)}</p>
      </div>
    </Link>
  )
}

const details = [
  { icon: MapPin, label: 'Visit us', value: site.address },
  { icon: Phone, label: 'Call us', value: site.phone, href: `tel:${site.phone.replace(/\s/g, '')}` },
  { icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
  { icon: Clock, label: 'Opening hours', value: site.hours },
]

export default function ContactPage() {
  const [params] = useSearchParams()
  const productSlug = params.get('product') ?? undefined

  return (
    <>
      <Seo title="Contact us" description={`Questions about frames, lenses or prescriptions? Message ${site.name} or visit our store.`} />
      <PageBanner title="Contact us" crumbs={[{ label: 'Contact' }]} />

      <div className="container grid gap-12 py-14 lg:grid-cols-[1fr_360px]">
        <section>
          <h2 className="mb-2 text-2xl font-medium">Send us a message</h2>
          <p className="mb-6 text-muted-foreground">We usually reply within one working day.</p>
          {productSlug && <ProductSummary slug={productSlug} />}
          {/* key: a new product link gives a fresh form */}
          <EnquiryForm
            key={productSlug ?? 'general'}
            productSlug={productSlug}
            defaultMessage={productSlug ? "Hi, I'd like to know more about this frame." : ''}
          />
        </section>

        <aside className="flex flex-col gap-6 bg-neutral-50 p-8">
          {details.map(({ icon: Icon, label, value, href }) => (
            <div key={label} className="flex gap-4">
              <Icon className="mt-0.5 size-6 shrink-0 text-brand" strokeWidth={1.5} />
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                {href ? (
                  <a href={href} className="font-medium text-ink hover:text-brand">{value}</a>
                ) : (
                  <p className="font-medium text-ink">{value}</p>
                )}
              </div>
            </div>
          ))}
        </aside>
      </div>
    </>
  )
}