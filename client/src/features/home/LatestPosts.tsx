import { Link } from 'react-router'
import GlassesArt from '@/components/GlassesArt'
import SectionTitle from '@/components/SectionTitle'
import { thumbnailUrl } from '@/features/media/api'
import type { PostCard } from '@/features/public/types'
import { formatDate } from '@/lib/format'

export function PostCardView({ post }: { post: PostCard }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group flex flex-col bg-white shadow-sm transition hover:shadow-lg">
      <div className="aspect-[16/10] overflow-hidden bg-neutral-100">
        {post.coverImage ? (
          <img
            src={thumbnailUrl(post.coverImage.url, 700).replace('h_700', 'h_440')}
            alt={post.coverImage.altText ?? post.title}
            loading="lazy"
            className="size-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-sky-50 to-rose-50">
            <GlassesArt shape="round" className="w-1/2" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        <p className="text-xs text-teal">{post.author.name}</p>
        <h3 className="font-sans text-lg leading-snug font-medium group-hover:text-brand">{post.title}</h3>
        {post.excerpt && <p className="line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>}
        {post.publishedAt && <p className="mt-auto pt-2 text-xs text-muted-foreground">{formatDate(post.publishedAt)}</p>}
      </div>
    </Link>
  )
}

export default function LatestPosts({ posts }: { posts: PostCard[] }) {
  if (posts.length === 0) return null
  return (
    <section className="bg-neutral-50 py-16">
      <div className="container">
        <SectionTitle
          action={
            <Link to="/blog" className="text-sm text-brand hover:underline">
              View all articles
            </Link>
          }
        >
          Eyewear News
        </SectionTitle>
        <div className="grid gap-8 md:grid-cols-3">
          {posts.map((post) => (
            <PostCardView key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  )
}