import { Link } from 'react-router'
import GlassesArt from '@/components/GlassesArt'

export default function PromoBand() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-teal to-cyan-300">
      {/* Big faded word in the background, like the demo */}
      <span className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 font-heading text-[10rem] leading-none font-bold text-white/15 select-none md:text-[14rem]">
        Summer
      </span>
      <div className="container relative grid min-h-80 items-center gap-8 py-14 md:grid-cols-2">
        <div className="flex flex-col items-start gap-4">
          <h2 className="text-3xl font-medium md:text-4xl">
            Join now &amp; earn 5% rewards
            <br />
            on every order.
          </h2>
          <p className="text-lg">
            <span className="font-semibold text-brand">₹2,499</span>{' '}
            <span className="text-ink/60 line-through">₹2,999</span>
          </p>
          <Link to="/shop" className="bg-brand px-6 py-3 text-sm font-medium text-white hover:bg-brand/90">
            Enquire now
          </Link>
        </div>
        <GlassesArt shape="aviator" frameColor="#1b1f3b" lensColor="#f97316" className="mx-auto w-3/4 rotate-6 drop-shadow-2xl" />
      </div>
    </section>
  )
}