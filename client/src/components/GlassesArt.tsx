import { cn } from '@/lib/utils'

type Shape = 'round' | 'square' | 'aviator' | 'cat-eye'

type GlassesArtProps = {
  shape?: string | null // accepts a product's frameShape, e.g. "Cat Eye"
  frameColor?: string
  lensColor?: string
  className?: string
}

function toShape(value?: string | null): Shape {
  const text = (value ?? '').toLowerCase()
  if (text.includes('square') || text.includes('rect') || text.includes('brow')) return 'square'
  if (text.includes('aviator') || text.includes('pilot')) return 'aviator'
  if (text.includes('cat')) return 'cat-eye'
  return 'round'
}

// One lens, drawn around its centre (cx, cy). The right lens is the left one mirrored.
const lensPath: Record<Shape, (cx: number) => string> = {
  round: (cx) => `M ${cx - 36} 55 a 36 36 0 1 0 72 0 a 36 36 0 1 0 -72 0`,
  square: (cx) => `M ${cx - 38} 30 h 76 a 10 10 0 0 1 10 10 v 34 a 14 14 0 0 1 -14 14 h -68 a 14 14 0 0 1 -14 -14 v -34 a 10 10 0 0 1 10 -10 z`,
  aviator: (cx) => `M ${cx - 38} 28 h 76 c 6 0 8 6 6 14 c -6 30 -22 46 -42 46 c -22 0 -40 -20 -44 -46 c -1 -8 0 -14 4 -14 z`,
  'cat-eye': (cx) => `M ${cx - 42} 26 c 20 6 50 6 80 4 c 6 0 6 8 2 16 c -8 26 -24 40 -44 40 c -22 0 -36 -16 -40 -40 c -1 -10 0 -18 2 -20 z`,
}

// A simple drawing of a pair of glasses, used as a placeholder image
export default function GlassesArt({ shape, frameColor = '#1b1f3b', lensColor = '#9ec5ff', className }: GlassesArtProps) {
  const lens = lensPath[toShape(shape)]
  return (
    <svg viewBox="0 0 260 110" className={cn('h-auto w-full', className)} role="img" aria-label="Glasses illustration">
      <g fill="none" stroke={frameColor} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
        <path d={lens(75)} fill={lensColor} fillOpacity="0.35" />
        <path d={lens(75)} transform="translate(260 0) scale(-1 1)" fill={lensColor} fillOpacity="0.35" />
        <path d="M 113 48 q 17 -14 34 0" />
        <path d="M 33 40 L 6 30" />
        <path d="M 227 40 L 254 30" />
      </g>
      <path d="M 50 40 q 10 -8 22 -6" stroke="white" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M 160 40 q 10 -8 22 -6" stroke="white" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7" />
    </svg>
  )
}