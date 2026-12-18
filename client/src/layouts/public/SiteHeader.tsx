import { ChevronDown, Menu, Search, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { NavLink, useLocation, useNavigate, useSearchParams } from 'react-router'
import { usePageLinks, usePublicCategories } from '@/features/public/api'
import { cn } from '@/lib/utils'
import Logo from './Logo'

type MenuItem = { label: string; to: string; children?: { label: string; to: string }[] }

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()

  // The box shows the current shop search (/shop?search=round), and is empty on other pages
  const urlSearch = location.pathname === '/shop' ? (params.get('search') ?? '') : ''
  const [search, setSearch] = useState(urlSearch)
  const [lastLocationKey, setLastLocationKey] = useState(location.key)
  if (location.key !== lastLocationKey) {
    // A new page was opened: reset the box to match the new URL
    setLastLocationKey(location.key)
    setSearch(urlSearch)
  }
  const { data: pages = [] } = usePageLinks()
  const { data: categories = [] } = usePublicCategories()

  // The Pages and Shop menus fill themselves from the CMS
  const menu: MenuItem[] = [
    { label: 'Home', to: '/' },
    { label: 'Pages', to: '#', children: pages.map((page) => ({ label: page.title, to: `/${page.slug}` })) },
    {
      label: 'Shop',
      to: '/shop',
      children: [
        { label: 'All frames', to: '/shop' },
        ...categories.map((category) => ({ label: category.name, to: `/shop?category=${category.slug}` })),
      ],
    },
    { label: 'Blog', to: '/blog' },
    { label: 'Contact', to: '/contact' },
  ]

  const handleSearch = (event: FormEvent) => {
    event.preventDefault()
    navigate(search.trim() ? `/shop?search=${encodeURIComponent(search.trim())}` : '/shop')
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <div className="container flex h-20 items-center gap-8">
        <Logo />

        <nav className="hidden flex-1 items-center gap-8 lg:flex">
          {menu.map((item) =>
            item.children ? (
              <div key={item.label} className="group relative">
                <button type="button" className="flex items-center gap-1 py-6 font-medium text-ink hover:text-brand">
                  {item.label} <ChevronDown className="size-4" />
                </button>
                <div className="invisible absolute top-full left-0 min-w-52 rounded-md border bg-white py-2 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
                  {item.children.length === 0 && <p className="px-4 py-2 text-sm text-muted-foreground">Nothing yet</p>}
                  {item.children.map((child) => (
                    <NavLink key={child.to} to={child.to} className="block px-4 py-2 text-sm hover:bg-neutral-50 hover:text-brand">
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => cn('font-medium hover:text-brand', isActive ? 'text-brand' : 'text-ink')}
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <form onSubmit={handleSearch} className="ml-auto hidden h-12 w-80 items-center rounded border md:flex" role="search">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Find your frames"
            aria-label="Search products"
            className="h-full flex-1 bg-transparent px-4 text-sm outline-none"
          />
          <button type="submit" aria-label="Search" className="border-l px-4 text-ink hover:text-brand">
            <Search className="size-5" />
          </button>
        </form>

        <button
          type="button"
          className="ml-auto lg:hidden md:ml-0"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X className="size-7" /> : <Menu className="size-7" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t bg-white lg:hidden">
          <div className="container flex flex-col gap-1 py-4">
            <form onSubmit={handleSearch} className="mb-3 flex h-11 items-center rounded border md:hidden">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find your frames"
                aria-label="Search products"
                className="h-full flex-1 bg-transparent px-3 text-sm outline-none"
              />
              <button type="submit" aria-label="Search" className="px-3">
                <Search className="size-5" />
              </button>
            </form>
            {menu.map((item) => (
              <div key={item.label}>
                {item.to !== '#' ? (
                  <NavLink to={item.to} onClick={() => setMobileOpen(false)} className="block py-2 font-medium">
                    {item.label}
                  </NavLink>
                ) : (
                  <p className="py-2 font-medium">{item.label}</p>
                )}
                {item.children?.map((child) => (
                  <NavLink key={child.to} to={child.to} onClick={() => setMobileOpen(false)} className="block py-1.5 pl-4 text-sm text-muted-foreground">
                    {child.label}
                  </NavLink>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}