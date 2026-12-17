import { RotateCcw, Truck } from 'lucide-react'
import { Link } from 'react-router'

export default function TopBar() {
  return (
    <div className="hidden bg-neutral-100 text-sm text-ink md:block">
      <div className="container flex h-11 items-center justify-between">
        <div className="flex items-center divide-x divide-neutral-300">
          <span className="flex items-center gap-2 pr-5">
            <Truck className="size-4" /> Free delivery
          </span>
          <span className="flex items-center gap-2 px-5">
            <RotateCcw className="size-4" /> 10-day returns
          </span>
          <span className="flex items-center gap-3 pl-5">
            Follow us
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-brand">Fb</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-brand">Ig</a>
            <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-brand">X</a>
          </span>
        </div>
        <Link to="/login" className="hover:text-brand">
          Login
        </Link>
      </div>
    </div>
  )
}