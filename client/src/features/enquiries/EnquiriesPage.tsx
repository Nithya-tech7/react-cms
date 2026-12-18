import { Mail, Phone } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useDeleteEnquiry, useEnquiries, useMarkEnquiry, type Enquiry } from './api'

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

function EnquiryCard({ enquiry }: { enquiry: Enquiry }) {
  const markEnquiry = useMarkEnquiry()
  const deleteEnquiry = useDeleteEnquiry()

  const handleDelete = () => {
    if (window.confirm(`Delete the enquiry from ${enquiry.name}? This can't be undone.`)) {
      deleteEnquiry.mutate(enquiry.id)
    }
  }

  // Replying opens your email app with their address and a subject filled in
  const subject = enquiry.product ? `Re: ${enquiry.product.name}` : 'Re: your enquiry'
  const replyLink = `mailto:${enquiry.email}?subject=${encodeURIComponent(subject)}`

  return (
    <article className={cn('flex flex-col gap-3 rounded-xl border p-5', !enquiry.isRead && 'border-brand/50 bg-brand/5')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium">
            {enquiry.name} {!enquiry.isRead && <Badge className="ml-1">New</Badge>}
          </p>
          <p className="text-xs text-muted-foreground">{dateTime.format(new Date(enquiry.createdAt))}</p>
        </div>
        {enquiry.product && (
          <Link to={`/shop/${enquiry.product.slug}`} target="_blank" className="text-sm text-brand hover:underline">
            About: {enquiry.product.name}
          </Link>
        )}
      </div>

      <p className="text-sm whitespace-pre-line">{enquiry.message}</p>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <a href={replyLink} className="flex items-center gap-1.5 hover:text-ink">
          <Mail className="size-4" /> {enquiry.email}
        </a>
        {enquiry.phone && (
          <a href={`tel:${enquiry.phone}`} className="flex items-center gap-1.5 hover:text-ink">
            <Phone className="size-4" /> {enquiry.phone}
          </a>
        )}
        <div className="ml-auto flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={markEnquiry.isPending}
            onClick={() => markEnquiry.mutate({ id: enquiry.id, isRead: !enquiry.isRead })}
          >
            {enquiry.isRead ? 'Mark as new' : 'Mark as read'}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteEnquiry.isPending}>
            Delete
          </Button>
        </div>
      </div>
    </article>
  )
}

export default function EnquiriesPage() {
  const [page, setPage] = useState(1)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const { data, isLoading, isError, error } = useEnquiries(page, unreadOnly)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Enquiries</h1>
          <p className="text-sm text-muted-foreground">Messages from the website's contact form.</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(event) => {
              setUnreadOnly(event.target.checked)
              setPage(1)
            }}
            className="size-4 accent-brand"
          />
          Only new ({data?.meta.unread ?? 0})
        </label>
      </div>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <p className="text-destructive">{error.message}</p>}
      {data && data.items.length === 0 && <p className="text-muted-foreground">No enquiries here yet.</p>}

      <div className="flex flex-col gap-4">
        {data?.items.map((enquiry) => (
          <EnquiryCard key={enquiry.id} enquiry={enquiry} />
        ))}
      </div>

      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
            Previous
          </Button>
          Page {page} of {data.meta.totalPages}
          <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= data.meta.totalPages}>
            Next
          </Button>
        </div>
      )}
    </div>
  )
}