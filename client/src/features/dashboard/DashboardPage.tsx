import { FileText, Glasses, Image, Inbox, Newspaper, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Role } from '@/features/auth/types'
import { useAuth } from '@/features/auth/useAuth'
import { formatDate } from '@/lib/format'
import type { Status } from '@/lib/types'
import { useDashboard } from './api'


type StatCardProps = {
  to: string
  label: string
  icon: ReactNode
  total: number
  detail?: string
}

function StatCard({ to, label, icon, total, detail }: StatCardProps) {
  return (
    <Link to={to} className="rounded-xl border bg-card p-5 transition hover:border-brand hover:shadow-sm">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-sm">{label}</span>
        {icon}
      </div>
      <p className="mt-2 text-3xl font-semibold">{total}</p>
      {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
    </Link>
  )
}

function StatusBadge({ status }: { status: Status }) {
  return <Badge variant={status === 'PUBLISHED' ? 'default' : 'secondary'}>{status === 'PUBLISHED' ? 'Published' : 'Draft'}</Badge>
}

const can = (role: Role | undefined, allowed: Role[]) => Boolean(role && allowed.includes(role))

export default function DashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, isError, error } = useDashboard()
  const role = user?.role
  const iconClass = 'size-5'

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>
  if (isError) return <p className="text-destructive">{error.message}</p>
  if (!data) return null

  const { counts } = data
  const split = (tally: { published: number; draft: number }) => `${tally.published} published · ${tally.draft} draft`

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Welcome back, {user?.name.split(' ')[0]}</h1>
          <p className="text-muted-foreground">Here's what's on the site right now.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/admin/posts/new">New post</Link>
          </Button>
          {can(role, ['ADMIN', 'EDITOR']) && (
            <Button asChild>
              <Link to="/admin/products/new">Add product</Link>
            </Button>
          )}
        </div>
      </div>

      {/* Each role only sees cards for screens it can open */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {can(role, ['ADMIN', 'EDITOR']) && (
          <StatCard to="/admin/products" label="Products" icon={<Glasses className={iconClass} />} total={counts.products.total} detail={split(counts.products)} />
        )}
        <StatCard
          to="/admin/posts"
          label={role === 'AUTHOR' ? 'My posts' : 'Posts'}
          icon={<Newspaper className={iconClass} />}
          total={counts.posts.total}
          detail={split(counts.posts)}
        />
        {can(role, ['ADMIN', 'EDITOR']) && (
          <StatCard to="/admin/pages" label="Pages" icon={<FileText className={iconClass} />} total={counts.pages.total} detail={split(counts.pages)} />
        )}
        <StatCard to="/admin/media" label="Images" icon={<Image className={iconClass} />} total={counts.media} />
        {can(role, ['ADMIN', 'EDITOR']) && (
          <StatCard to="/admin/enquiries" label="New enquiries" icon={<Inbox className={iconClass} />} total={counts.newEnquiries} />
        )}
        {role === 'ADMIN' && <StatCard to="/admin/users" label="Users" icon={<Users className={iconClass} />} total={counts.users} />}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{role === 'AUTHOR' ? 'My recent posts' : 'Recent posts'}</CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentPosts.length === 0 && <p className="text-sm text-muted-foreground">No posts yet.</p>}
            <ul className="divide-y">
              {data.recentPosts.map((post) => (
                <li key={post.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link to={`/admin/posts/${post.id}`} className="block truncate font-medium hover:underline">
                      {post.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {post.author.name} · updated {formatDate(post.updatedAt)}
                    </p>
                  </div>
                  <StatusBadge status={post.status} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {can(role, ['ADMIN', 'EDITOR']) && (
          <Card>
            <CardHeader>
              <CardTitle>Recently updated products</CardTitle>
            </CardHeader>
            <CardContent>
              {data.recentProducts.length === 0 && <p className="text-sm text-muted-foreground">No products yet.</p>}
              <ul className="divide-y">
                {data.recentProducts.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <Link to={`/admin/products/${product.id}`} className="block truncate font-medium hover:underline">
                        {product.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">updated {formatDate(product.updatedAt)}</p>
                    </div>
                    <StatusBadge status={product.status} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}