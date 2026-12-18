import { useParams } from 'react-router'
import PageBanner from '@/components/PageBanner'
import RichContent from '@/components/RichContent'
import Seo from '@/components/Seo'
import { usePublicPage } from '@/features/public/api'
import NotFoundPage from '@/pages/NotFoundPage'

// Any published page from the admin, at /its-slug (for example /about-us)
export default function CmsPage() {
  const { slug = '' } = useParams()
  const { data: page, isLoading, isError } = usePublicPage(slug)

  if (isLoading) return <p className="container py-24 text-muted-foreground">Loading…</p>
  if (isError || !page) return <NotFoundPage />

  return (
    <>
      <Seo
        title={page.metaTitle || page.title}
        description={page.metaDescription}
        image={page.ogImageUrl}
        canonical={page.canonicalUrl}
      />
      <PageBanner title={page.title} crumbs={[{ label: page.title }]} />
      <div className="container py-14">
        <RichContent html={page.content} className="mx-auto max-w-3xl" />
      </div>
    </>
  )
}