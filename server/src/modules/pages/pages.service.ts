import { prisma } from '../../config/prisma.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { HttpError } from '../../utils/HttpError.js'
import { pageMeta, paginate, type ListQuery } from '../../utils/common.schema.js'
import { uniqueSlug } from '../../utils/slug.js'
import type { PageInput, PageUpdate } from './pages.schema.js'

const authorSelect = { select: { id: true, name: true } } as const

async function pageSlug(source: string, exceptId?: number) {
  return uniqueSlug(source, async (slug) => {
    const found = await prisma.page.findUnique({ where: { slug }, select: { id: true } })
    return !!found && found.id !== exceptId
  })
}

export async function listPages(query: ListQuery) {
  const where: Prisma.PageWhereInput = {
    ...(query.status && { status: query.status }),
    ...(query.search && { title: { contains: query.search } }),
  }
  const [items, total] = await Promise.all([
    prisma.page.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      ...paginate(query),
      select: { id: true, title: true, slug: true, status: true, updatedAt: true, author: authorSelect },
    }),
    prisma.page.count({ where }),
  ])
  return { items, meta: pageMeta(query, total) }
}

export async function getPage(id: number) {
  const page = await prisma.page.findUnique({ where: { id }, include: { author: authorSelect } })
  if (!page) {
    throw new HttpError(404, 'Page not found')
  }
  return page
}

export async function createPage(input: PageInput, authorId: number) {
  const slug = await pageSlug(input.slug || input.title)
  return prisma.page.create({ data: { ...input, slug, authorId } })
}

export async function updatePage(id: number, input: PageUpdate) {
  await getPage(id)
  const slug = input.slug !== undefined ? await pageSlug(input.slug || input.title || 'page', id) : undefined
  return prisma.page.update({ where: { id }, data: { ...input, ...(slug && { slug }) } })
}

export async function deletePage(id: number) {
  await getPage(id)
  await prisma.page.delete({ where: { id } })
}