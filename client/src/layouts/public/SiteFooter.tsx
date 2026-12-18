import { CreditCard, MapPin, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import { usePageLinks, usePublicCategories } from '@/features/public/api'
import Logo from './Logo'

export default function SiteFooter() {
  const { data: pages = [] } = usePageLinks()
  const { data: categories = [] } = usePublicCategories()

  return (
    <footer className="bg-white">
      <div className="container grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          <Logo className="text-2xl" />
          <p className="text-xl font-light text-muted-foreground">Got questions? Call us</p>
          <p className="-mt-3 text-2xl text-ink">+91 98765 43210</p>
          <p className="text-sm italic text-muted-foreground">12 MG Road, Bengaluru, Karnataka 560001</p>
          <a
            href="https://maps.google.com/?q=MG+Road+Bengaluru"
            target="_blank"
            rel="noreferrer"
            className="flex w-fit items-center gap-2 rounded bg-brand px-6 py-3 text-sm font-medium text-white hover:bg-brand/90"
          >
            <MapPin className="size-4" /> View on map
          </a>
        </div>

        <div>
          <h3 className="mb-5 text-lg font-medium">Shop with confidence</h3>
          <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-teal" /> Genuine frames, 1-year warranty
            </li>
            <li className="flex items-center gap-2">
              <CreditCard className="size-4 text-teal" /> Pay in store: cards, UPI and cash
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-lg font-medium">Quick links</h3>
          <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
            <li>
              <Link to="/blog" className="hover:text-brand">Blog</Link>
            </li>
            {pages.map((page) => (
              <li key={page.slug}>
                <Link to={`/${page.slug}`} className="hover:text-brand">{page.title}</Link>
              </li>
            ))}
            <li>
              <Link to="/contact" className="hover:text-brand">Contact us</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-lg font-medium">Shop</h3>
          <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link to={`/shop?category=${category.slug}`} className="hover:text-brand">{category.name}</Link>
              </li>
              
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-neutral-100">
        <div className="container flex flex-col items-center justify-between gap-3 py-6 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Optica. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-brand">Facebook</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-brand">Instagram</a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-brand">LinkedIn</a>
          </div>
        </div>
      </div>
    </footer>
  )
}