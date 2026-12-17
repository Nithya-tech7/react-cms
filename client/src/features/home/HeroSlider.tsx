import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import GlassesArt from '@/components/GlassesArt'
import { cn } from '@/lib/utils'

// Edit these to change the slides
const slides = [
  {
    badge: 'Code: OPTICA10',
    title: 'Protect Your Eyes',
    text: 'Feather-light titanium frames with scratch-resistant, UV-blocking lenses for every day.',
    link: '/shop',
    background: 'from-orange-50 via-rose-50 to-sky-100',
    shape: 'round',
    frameColor: '#1b1f3b',
    lensColor: '#2563eb',
  },
  {
    badge: 'New season',
    title: 'Sunglasses For Summer',
    text: 'Polarised aviators and cat-eyes that look as good as they protect.',
    link: '/shop?category=sunglasses',
    background: 'from-teal-50 via-cyan-50 to-amber-50',
    shape: 'aviator',
    frameColor: '#b45309',
    lensColor: '#0f766e',
  },
  {
    badge: 'Blue light',
    title: 'Made For Screens',
    text: 'Blue-light lenses that keep your eyes fresh through long workdays.',
    link: '/shop',
    background: 'from-indigo-50 via-violet-50 to-pink-50',
    shape: 'square',
    frameColor: '#7c3aed',
    lensColor: '#60a5fa',
  },
]

export default function HeroSlider() {
  const [current, setCurrent] = useState(0)

  // Move to the next slide every 6 seconds; restarts whenever the slide changes
  useEffect(() => {
    const timer = setTimeout(() => setCurrent((index) => (index + 1) % slides.length), 6000)
    return () => clearTimeout(timer)
  }, [current])

  return (
    <section className="relative overflow-hidden" aria-roledescription="carousel">
      {slides.map((slide, index) => (
        <div
          key={slide.title}
          className={cn(
            'bg-gradient-to-r transition-opacity duration-700',
            slide.background,
            index === current ? 'relative opacity-100' : 'pointer-events-none absolute inset-0 opacity-0',
          )}
          aria-hidden={index !== current}
        >
          <div className="container grid min-h-[480px] items-center gap-8 py-16 md:grid-cols-2 lg:min-h-[560px]">
            <div className="relative z-10 flex flex-col items-start gap-5">
              <span className="bg-brand px-3 py-1.5 text-sm font-medium text-white">{slide.badge}</span>
              <h1 className="text-4xl font-medium md:text-6xl">{slide.title}</h1>
              <p className="max-w-md text-muted-foreground">{slide.text}</p>
              <Link
                to={slide.link}
                className="mt-2 border-2 border-ink px-6 py-3 text-xs font-semibold tracking-widest text-ink uppercase transition hover:bg-ink hover:text-white"
              >
                View collections
              </Link>
            </div>
            <div className="relative flex items-center justify-center">
              <div className="absolute size-72 rounded-full bg-white/70 md:size-96" />
              <GlassesArt
                shape={slide.shape}
                frameColor={slide.frameColor}
                lensColor={slide.lensColor}
                className="relative w-4/5 -rotate-6 drop-shadow-xl"
              />
            </div>
          </div>
        </div>
      ))}

      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            onClick={() => setCurrent(index)}
            aria-label={`Show slide ${index + 1}`}
            className={cn('h-2.5 rounded-full transition-all', index === current ? 'w-8 bg-brand' : 'w-2.5 bg-ink/30')}
          />
        ))}
      </div>
    </section>
  )
}