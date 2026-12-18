import DOMPurify from 'dompurify'
import { useMemo } from 'react'
import { cn } from '@/lib/utils'

// Shows HTML written in the TipTap editor. DOMPurify strips anything dangerous
// (scripts, onclick=...), so a bad post can't run code in a visitor's browser.
export default function RichContent({ html, className }: { html: string; className?: string }) {
  const clean = useMemo(() => DOMPurify.sanitize(html), [html])
  return (
    <div
      className={cn(
        'prose max-w-none prose-headings:font-heading prose-headings:text-ink prose-a:text-brand prose-img:rounded',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  )
}