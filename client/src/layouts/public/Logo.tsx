import { Glasses } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

export default function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2 font-heading text-3xl font-semibold text-ink', className)}>
      <span className="flex size-10 items-center justify-center rounded-full bg-brand text-white">
        <Glasses className="size-6" />
      </span>
      <span>
        Optica<span className="text-brand">.</span>
      </span>
    </Link>
  )
}