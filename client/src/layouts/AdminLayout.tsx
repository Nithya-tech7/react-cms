import { NavLink, Outlet } from 'react-router'

const adminLinks = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/pages', label: 'Pages' },
  { to: '/admin/posts', label: 'Posts' },
  { to: '/admin/media', label: 'Media' },
]

export default function AdminLayout() {
  return (
    <div className="flex min-h-svh">
      <aside className="w-60 bg-primary p-4 text-primary-foreground">
        <p className="mb-6 font-heading text-xl font-semibold">Optica Admin</p>
        <nav className="flex flex-col gap-1">
          {adminLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/admin'}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm ${isActive ? 'bg-brand text-brand-foreground' : 'hover:bg-white/10'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  )
}