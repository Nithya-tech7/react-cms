import { prisma } from '../../config/prisma.js'
import type { Prisma } from '../../generated/prisma/client.js'
import type { Role } from '../../generated/prisma/enums.js'
import { HttpError } from '../../utils/HttpError.js'
import { pageMeta, paginate, type ListQuery } from '../../utils/common.schema.js'
import { uniqueSlug } from '../../utils/slug.js'
import type { PostInput, PostUpdate } from './posts.schema.js'

type CurrentUser = { id: number; role: Role }

const authorSelect = { select: { id: true, name: true } } as const
const canPublish = (user: CurrentUser) => user.role === 'ADMIN' || user.role === 'EDITOR'

async function postSlug(source: string, exceptId?: number) {
  return uniqueSlug(source, async (slug) => {
    const found = await prisma.post.findUnique({ where: { slug }, select: { id: true } })
    return !!found && found.id !== exceptId
  })
}

export async function listPosts(query: ListQuery, user: CurrentUser) {
  const where: Prisma.PostWhereInput = {
    ...(query.status && { status: query.status }),
    ...(query.search && { title: { contains: query.search } }),
    ...(!canPublish(user) && { authorId: user.id }), // authors only see their own posts
  }
  const [items, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      ...paginate(query),
      select: { id: true, title: true, slug: true, status: true, publishedAt: true, updatedAt: true, author: authorSelect },
    }),
    prisma.post.count({ where }),
  ])
  return { items, meta: pageMeta(query, total) }
}

export async function getPost(id: number, user: CurrentUser) {
  const post = await prisma.post.findUnique({ where: { id }, include: { author: authorSelect, coverImage: true } })
  // Authors get "not found" for other people's posts, so they can't tell those exist
  if (!post || (!canPublish(user) && post.authorId !== user.id)) {
    throw new HttpError(404, 'Post not found')
  }
  return post
}

export async function createPost(input: PostInput, user: CurrentUser) {
  if (input.status === 'PUBLISHED' && !canPublish(user)) {
    throw new HttpError(403, 'Authors can save drafts only. An editor will publish it.')
  }
  const slug = await postSlug(input.slug || input.title)
  return prisma.post.create({
    data: {
      ...input,
      slug,
      authorId: user.id,
      publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
    },
  })
}

export async function updatePost(id: number, input: PostUpdate, user: CurrentUser) {
  const existing = await getPost(id, user)

  if (!canPublish(user)) {
    if (existing.status === 'PUBLISHED') {
      throw new HttpError(403, 'This post is published. Only an editor can change it now.')
    }
    if (input.status === 'PUBLISHED') {
      throw new HttpError(403, 'Authors can save drafts only. An editor will publish it.')
    }
  }

  const slug = input.slug !== undefined ? await postSlug(input.slug || input.title || existing.title, id) : undefined
  // First time it goes live, remember when
  const publishedAt =
    input.status === 'PUBLISHED' && !existing.publishedAt ? new Date() : undefined

  return prisma.post.update({
    where: { id },
    data: { ...input, ...(slug && { slug }), ...(publishedAt && { publishedAt }) },
  })
}

export async function deletePost(id: number, user: CurrentUser) {
  const existing = await getPost(id, user)
  if (!canPublish(user) && existing.status === 'PUBLISHED') {
    throw new HttpError(403, 'Only an editor can delete a published post.')
  }
  await prisma.post.delete({ where: { id } })
}