import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'

// The tall red "Back to top" tab on the right, shown after scrolling down
export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed right-4 bottom-8 z-40 flex flex-col items-center gap-2 rounded bg-brand px-3 py-4 text-xs font-semibold tracking-widest text-white shadow-lg hover:bg-brand/90"
      aria-label="Back to top"
    >
      <ArrowUp className="size-5" />
      <span className="[writing-mode:vertical-rl] rotate-180">BACK TOP</span>
    </button>
  )
}