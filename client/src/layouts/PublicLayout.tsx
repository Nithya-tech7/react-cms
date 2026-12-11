import { NavLink, Outlet } from 'react-router'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About' },
]

export default function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <NavLink to="/" className="font-heading text-2xl font-semibold">
            Optica
          </NavLink>
          <nav className="flex gap-6">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  isActive ? 'font-medium text-brand' : 'text-muted-foreground hover:text-foreground'
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t bg-primary text-primary-foreground">
        <div className="container py-8 text-sm">© {new Date().getFullYear()} Optica. All rights reserved.</div>
      </footer>
    </div>
  )
}