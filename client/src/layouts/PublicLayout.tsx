import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import BackToTop from './public/BackToTop'
import NewsletterBand from './public/NewsletterBand'
import SiteFooter from './public/SiteFooter'
import SiteHeader from './public/SiteHeader'
import TopBar from './public/TopBar'

export default function PublicLayout() {
  const { pathname } = useLocation()

  // Start each new page at the top
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-svh flex-col bg-white text-ink">
      <TopBar />
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <NewsletterBand />
      <SiteFooter />
      <BackToTop />
    </div>
  )
}