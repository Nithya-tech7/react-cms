import { Link } from 'react-router'

export default function HomePage() {
  return (
    <section className="container flex flex-col items-start gap-4 py-24">
      <p className="text-sm font-medium uppercase tracking-widest text-brand">New collection</p>
      <h1 className="text-5xl font-semibold">See the world clearly</h1>
      <Link to="/shop" className="rounded-md bg-primary px-5 py-2 text-primary-foreground">
        Shop frames
      </Link>
    </section>
  )
}