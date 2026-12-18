import { NavLink, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import type { Role } from '@/features/auth/types'
import { useAuth, useLogout } from '@/features/auth/useAuth'

const adminLinks: { to: string; label: string; roles?: Role[] }[] = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products', roles: ['ADMIN', 'EDITOR'] },
  { to: '/admin/pages', label: 'Pages', roles: ['ADMIN', 'EDITOR'] },
  { to: '/admin/posts', label: 'Posts' },
  { to: '/admin/media', label: 'Media' },
  { to: '/admin/users', label: 'Users', roles: ['ADMIN'] },
  { to: '/admin/enquiries', label: 'Enquiries', roles: ['ADMIN', 'EDITOR'] },
]

export default function AdminLayout() {
  const { user } = useAuth()
  const logout = useLogout()
  const navigate = useNavigate()

  // Only show links this user's role is allowed to open
  const visibleLinks = adminLinks.filter((link) => !link.roles || (user && link.roles.includes(user.role)))


  const handleLogout = () => {
  logout.mutate(undefined, {
    onSuccess: () => navigate('/login', { replace: true, state: null }),
  })
}

  return (
    <div className="flex min-h-svh">
      <title>Optica Admin</title>
      <aside className="sticky top-0 flex h-svh w-60 shrink-0 flex-col bg-primary p-4 text-primary-foreground">
        <p className="mb-6 font-heading text-xl font-semibold">Optica Admin</p>
        <nav className="flex flex-col gap-1">
          {visibleLinks.map((link) => (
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

        <div className="mt-auto border-t border-white/20 pt-4 text-sm">
          <p className="font-medium">{user?.name}</p>
          <p className="mb-3 text-xs opacity-70">{user?.role}</p>
          <Button variant="secondary" size="sm" className="w-full" onClick={handleLogout} disabled={logout.isPending}>
            Log out
          </Button>
        </div>
      </aside>
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  )
}