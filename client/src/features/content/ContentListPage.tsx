import { useState } from 'react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate } from '@/lib/format'
import type { Status } from '@/lib/types'
import { useDeleteContent, useContentList } from './api'
import type { ContentKind, ContentListItem } from './types'

const labels = {
  pages: { title: 'Pages', add: 'Add page', empty: 'No pages found.' },
  posts: { title: 'Posts', add: 'Write post', empty: 'No posts found.' },
}

export default function ContentListPage({ kind }: { kind: ContentKind }) {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<Status | ''>('')

  const { data, isLoading, isError, error } = useContentList(kind, { page, search, status })
  const deleteItem = useDeleteContent(kind)
  const text = labels[kind]

  const handleDelete = (item: ContentListItem) => {
    if (window.confirm(`Delete "${item.title}"? This can't be undone.`)) {
      deleteItem.mutate(item.id)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">{text.title}</h1>
        <Button asChild>
          <Link to={`/admin/${kind}/new`}>{text.add}</Link>
        </Button>
      </div>

      <div className="flex gap-3">
        <Input
          placeholder="Search by title"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          className="max-w-xs"
        />
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as Status | '')
            setPage(1)
          }}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
        </select>
      </div>

      {isError && <p className="text-destructive">{error.message}</p>}
      {deleteItem.error && <p className="text-destructive">{deleteItem.error.message}</p>}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            )}
            {data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  {text.empty}
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  {item.title}
                  <div className="text-xs text-muted-foreground">/{item.slug}</div>
                </TableCell>
                <TableCell>{item.author.name}</TableCell>
                <TableCell>
                  <Badge variant={item.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                    {item.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(item.updatedAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/admin/${kind}/${item.id}`}>Edit</Link>
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(item)} disabled={deleteItem.isPending}>
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm">
          <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
            Previous
          </Button>
          <span>
            Page {data.meta.page} of {data.meta.totalPages}
          </span>
          <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= data.meta.totalPages}>
            Next
          </Button>
        </div>
      )}
    </div>
  )
}