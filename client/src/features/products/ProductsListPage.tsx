import { useState } from 'react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { thumbnailUrl } from '@/features/media/api'
import { formatDate, formatPrice } from '@/lib/format'
import type { Status } from '@/lib/types'
import { useDeleteProduct, useProducts } from './api'
import type { Product } from './types'

export default function ProductsListPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<Status | ''>('')

  const { data, isLoading, isError, error } = useProducts({ page, search, status })
  const deleteProduct = useDeleteProduct()

  const handleDelete = (product: Product) => {
    if (window.confirm(`Delete "${product.name}"? This can't be undone.`)) {
      deleteProduct.mutate(product.id)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Products</h1>
        <Button asChild>
          <Link to="/admin/products/new">Add product</Link>
        </Button>
      </div>

      <div className="flex gap-3">
        <Input
          placeholder="Search by name or SKU"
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

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            )}
            {data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                  No products found.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  {product.images[0] ? (
                    <img
                      src={thumbnailUrl(product.images[0].media.url, 80)}
                      alt={product.images[0].media.altText ?? ''}
                      className="size-10 rounded object-cover"
                    />
                  ) : (
                    <div className="size-10 rounded bg-muted" />
                  )}
                </TableCell>
                <TableCell className="font-medium">
                  {product.name}
                  {product.isFeatured && <span className="ml-2 text-xs text-brand">★ Featured</span>}
                  {product.sku && <div className="text-xs text-muted-foreground">{product.sku}</div>}
                </TableCell>
                <TableCell>{product.category?.name ?? '-'}</TableCell>
                <TableCell>
                  {product.salePrice ? (
                    <>
                      <span>{formatPrice(product.salePrice)}</span>{' '}
                      <span className="text-xs text-muted-foreground line-through">{formatPrice(product.price)}</span>
                    </>
                  ) : (
                    formatPrice(product.price)
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={product.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                    {product.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(product.updatedAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/admin/products/${product.id}`}>Edit</Link>
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(product)}
                      disabled={deleteProduct.isPending}
                    >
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