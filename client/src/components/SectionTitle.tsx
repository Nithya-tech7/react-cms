import type { ReactNode } from 'react'

export default function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <h2 className="relative pb-3 text-2xl font-medium after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-12 after:bg-brand md:text-3xl">
        {children}
      </h2>
      {action}
    </div>
  )
}