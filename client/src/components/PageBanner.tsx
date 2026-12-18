import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'

type Crumb = { label: string; to?: string }

// Grey title band with breadcrumbs, used at the top of inner pages
export default function PageBanner({ title, crumbs = [] }: { title: string; crumbs?: Crumb[] }) {
  return (
    <section className="bg-neutral-100 py-12">
      <div className="container">
        <h1 className="text-3xl font-medium md:text-4xl">{title}</h1>
        <nav aria-label="Breadcrumb" className="mt-3 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-brand">
            Home
          </Link>
          {crumbs.map((crumb) => (
            <span key={crumb.label} className="flex items-center gap-1">
              <ChevronRight className="size-3.5" />
              {crumb.to ? (
                <Link to={crumb.to} className="hover:text-brand">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-ink">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      </div>
    </section>
  )
}