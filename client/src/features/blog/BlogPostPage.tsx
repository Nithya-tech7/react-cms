import { Link, useParams } from 'react-router'
import GlassesArt from '@/components/GlassesArt'
import PageBanner from '@/components/PageBanner'
import RichContent from '@/components/RichContent'
import Seo from '@/components/Seo'
import { thumbnailUrl } from '@/features/media/api'
import { usePublicPost } from '@/features/public/api'
import { formatDate } from '@/lib/format'
import NotFoundPage from '@/pages/NotFoundPage'

export default function BlogPostPage() {
  const { slug = '' } = useParams()
  const { data, isLoading, isError } = usePublicPost(slug)

  if (isLoading) return <p className="container py-24 text-muted-foreground">Loading…</p>
  if (isError || !data) return <NotFoundPage />

  const { post, recent } = data

  return (
    <>
      <Seo
        title={post.metaTitle || post.title}
        description={post.metaDescription || post.excerpt || post.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 155)}
        image={post.ogImageUrl || post.coverImage?.url}
        canonical={post.canonicalUrl}
        type="article"
      />
      <PageBanner title="Blog" crumbs={[{ label: 'Blog', to: '/blog' }, { label: post.title }]} />

      <div className="container grid gap-12 py-14 lg:grid-cols-[1fr_320px]">
        <article>
          {post.coverImage && (
            <img
              src={thumbnailUrl(post.coverImage.url, 1200)}
              alt={post.coverImage.altText ?? post.title}
              className="mb-8 aspect-[16/9] w-full rounded object-cover"
            />
          )}
          <p className="text-sm text-muted-foreground">
            <span className="text-teal">{post.author.name}</span>
            {post.publishedAt && <> · {formatDate(post.publishedAt)}</>}
          </p>
          <h1 className="mt-2 mb-6 text-3xl font-medium md:text-4xl">{post.title}</h1>
          <RichContent html={post.content} />
        </article>

        {recent.length > 0 && (
          <aside>
            <h2 className="mb-5 text-lg font-medium">Recent posts</h2>
            <ul className="flex flex-col gap-5">
              {recent.map((item) => (
                <li key={item.id}>
                  <Link to={`/blog/${item.slug}`} className="group flex gap-4">
                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded bg-neutral-100">
                      {item.coverImage ? (
                        <img src={thumbnailUrl(item.coverImage.url, 160)} alt="" className="size-full object-cover" />
                      ) : (
                        <GlassesArt shape="round" className="w-3/4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium group-hover:text-brand">{item.title}</p>
                      {item.publishedAt && <p className="mt-1 text-xs text-muted-foreground">{formatDate(item.publishedAt)}</p>}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </>
  )
}