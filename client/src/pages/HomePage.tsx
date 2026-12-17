import SectionTitle from '@/components/SectionTitle'
import BrandStrip from '@/features/home/BrandStrip'
import HeroSlider from '@/features/home/HeroSlider'
import LatestPosts from '@/features/home/LatestPosts'
import PromoBand from '@/features/home/PromoBand'
import PromoBanners from '@/features/home/PromoBanners'
import ServiceStrip from '@/features/home/ServiceStrip'
import TopCategories from '@/features/home/TopCategories'
import { useHomeData } from '@/features/public/api'
import ProductCard from '@/features/public/ProductCard'

const partnerBrands = [
  { name: 'WALKERS', style: 'font-serif tracking-widest' },
  { name: 'Halo Optics', style: 'italic' },
  { name: 'THE PEAKS', style: 'font-black text-xl tracking-[0.2em]' },
  { name: 'Brightside', style: 'font-mono' },
  { name: 'BORTOLI', style: 'font-semibold tracking-[0.3em]' },
]

export default function HomePage() {
  const { data, isLoading } = useHomeData()

  return (
    <>
      <title>Optica | Eyeglasses &amp; Sunglasses</title>
      <meta name="description" content="Shop eyeglasses, sunglasses and blue-light frames at Optica. Enquire online, try in store." />

      <HeroSlider />
      <PromoBanners />
      <BrandStrip />

      <section className="container py-16">
        <SectionTitle>Recommended for you</SectionTitle>
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {data && data.featured.length === 0 && (
          <p className="text-muted-foreground">No featured frames yet. Tick "featured" on a published product in the admin.</p>
        )}
        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {data?.featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <PromoBand />
      <ServiceStrip />
      {data && <TopCategories categories={data.categories} />}
      {data && <LatestPosts posts={data.posts} />}
      <BrandStrip brands={partnerBrands} className="py-14" />
    </>
  )
}