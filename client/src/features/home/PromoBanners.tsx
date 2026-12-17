import { Link } from 'react-router'
import GlassesArt from '@/components/GlassesArt'

export default function PromoBanners() {
  return (
    <section className="container grid gap-6 py-16 md:grid-cols-2">
      <Link to="/shop?gender=MEN" className="group relative flex min-h-56 overflow-hidden bg-neutral-600 p-8 text-white">
        <div className="relative z-10 flex flex-col">
          <p className="text-xl font-light">Glasses for Men</p>
          <p className="mt-1 font-heading text-4xl font-semibold">₹1,499</p>
          <span className="mt-auto text-xs font-semibold tracking-widest uppercase group-hover:underline">More details</span>
        </div>
        <GlassesArt shape="square" frameColor="#111827" lensColor="#d1d5db" className="absolute right-4 bottom-8 w-1/2 transition duration-500 group-hover:scale-110" />
      </Link>

      <Link to="/shop?gender=WOMEN" className="group relative flex min-h-56 overflow-hidden bg-pink-200 p-8 text-ink">
        <div className="relative z-10 flex flex-col">
          <p className="text-sm">From ₹1,299</p>
          <p className="mt-1 font-heading text-3xl font-medium">Glasses for Her</p>
          <span className="mt-auto w-fit bg-white px-4 py-2 text-xs font-semibold tracking-widest uppercase">More details</span>
        </div>
        <GlassesArt shape="cat-eye" frameColor="#be123c" lensColor="#fb7185" className="absolute right-4 bottom-8 w-1/2 transition duration-500 group-hover:scale-110" />
      </Link>
    </section>
  )
}