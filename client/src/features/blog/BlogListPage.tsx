import { useSearchParams } from 'react-router'
import PageBanner from '@/components/PageBanner'
import Pagination from '@/components/Pagination'
import Seo from '@/components/Seo'
import { PostCardView } from '@/features/home/LatestPosts'
import { usePublicPosts } from '@/features/public/api'

export default function BlogListPage() {
  const [params, setParams] = useSearchParams()
  const page = Number(params.get('page')) || 1
  const { data, isLoading, isError } = usePublicPosts(page)

  function changePage(next: number) {
    setParams(next === 1 ? {} : { page: String(next) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <Seo title="Blog" description="Eyewear tips, frame guides and news from Optica." />
      <PageBanner title="Blog" crumbs={[{ label: 'Blog' }]} />

      <div className="bg-neutral-50 py-14">
        <div className="container">
          {isLoading && <p className="text-muted-foreground">Loading posts…</p>}
          {isError && <p className="text-destructive">Couldn't load posts. Please try again.</p>}
          {data && data.items.length === 0 && <p className="py-16 text-center text-muted-foreground">No posts yet.</p>}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {data?.items.map((post) => (
              <PostCardView key={post.id} post={post} />
            ))}
          </div>
          {data && <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={changePage} />}
        </div>
      </div>
    </>
  )
}