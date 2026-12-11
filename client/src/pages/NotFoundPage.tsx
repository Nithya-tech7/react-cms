import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="container py-24 text-center">
      <h1 className="text-6xl font-semibold">404</h1>
      <p className="mt-2 text-muted-foreground">Sorry, we couldn't find that page.</p>
      <Link to="/" className="mt-6 inline-block text-brand underline">
        Back to home
      </Link>
    </div>
  )
}