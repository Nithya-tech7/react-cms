import { Link } from 'react-router'
import GlassesArt from '@/components/GlassesArt'

export default function NotFoundPage() {
  return (
    <div className="container flex flex-col items-center py-20 text-center">
      <title>Page not found | Optica</title>
      <meta name="robots" content="noindex" />
      <GlassesArt shape="round" className="w-64 opacity-80" />
      <h1 className="mt-6 text-6xl font-semibold">404</h1>
      <p className="mt-2 text-muted-foreground">Sorry, we couldn't find that page. It may have moved or been unpublished.</p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="bg-brand px-6 py-3 text-sm font-medium text-white hover:bg-brand/90">
          Back to home
        </Link>
        <Link to="/shop" className="border-2 border-ink px-6 py-3 text-sm font-medium text-ink hover:bg-ink hover:text-white">
          Browse frames
        </Link>
      </div>
    </div>
  )
}