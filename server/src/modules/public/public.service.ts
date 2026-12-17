import { prisma } from '../../config/prisma.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { HttpError } from '../../utils/HttpError.js'
import type { PublicPostQuery, PublicProductQuery } from './public.schema.js'

// Only PUBLISHED content ever leaves these functions

const productCardInclude = {
  category: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: 'asc' }, take: 2, include: { media: true } }, // 2 = main + hover image
} satisfies Prisma.ProductInclude

const postCardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  publishedAt: true,
  coverImage: true,
  author: { select: { name: true } },
} satisfies Prisma.PostSelect

const productOrder: Record<PublicProductQuery['sort'], Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  'price-asc': { price: 'asc' },
  'price-desc': { price: 'desc' },
}

export async function listPublicProducts(query: PublicProductQuery) {
  const where: Prisma.ProductWhereInput = {
    status: 'PUBLISHED',
    ...(query.search && { name: { contains: query.search } }),
    ...(query.category && { category: { slug: query.category } }),
    ...(query.frameShape && { frameShape: query.frameShape }),
    ...(query.brand && { brand: query.brand }),
    // "Men" also shows unisex frames, and so does "Women"
    ...(query.gender && { gender: { in: query.gender === 'KIDS' ? ['KIDS'] : [query.gender, 'UNISEX'] } }),
  }
  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: productOrder[query.sort],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: productCardInclude,
    }),
    prisma.product.count({ where }),
  ])
  return {
    items,
    meta: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize) },
  }
}

export async function getPublicProduct(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: 'asc' }, include: { media: true } },
    },
  })
  if (!product) {
    throw new HttpError(404, 'Product not found')
  }
  const related = await prisma.product.findMany({
    where: { status: 'PUBLISHED', categoryId: product.categoryId, id: { not: product.id } },
    take: 4,
    orderBy: { createdAt: 'desc' },
    include: productCardInclude,
  })
  return { product, related }
}

// Values for the shop filters, taken from published products
export async function getProductFilters() {
  const [categories, shapes, brands] = await Promise.all([
    listPublicCategories(),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', frameShape: { not: null } },
      distinct: ['frameShape'],
      select: { frameShape: true },
      orderBy: { frameShape: 'asc' },
    }),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', brand: { not: null } },
      distinct: ['brand'],
      select: { brand: true },
      orderBy: { brand: 'asc' },
    }),
  ])
  return {
    categories,
    frameShapes: shapes.map((item) => item.frameShape as string),
    brands: brands.map((item) => item.brand as string),
  }
}

export function listPublicCategories() {
  return prisma.productCategory.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      image: true,
      _count: { select: { products: { where: { status: 'PUBLISHED' } } } },
    },
  })
}

export async function listPublicPosts(query: PublicPostQuery) {
  const where: Prisma.PostWhereInput = { status: 'PUBLISHED' }
  const [items, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: postCardSelect,
    }),
    prisma.post.count({ where }),
  ])
  return {
    items,
    meta: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize) },
  }
}

export async function getPublicPost(slug: string) {
  const post = await prisma.post.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include: { coverImage: true, author: { select: { name: true } } },
  })
  if (!post) {
    throw new HttpError(404, 'Post not found')
  }
  const recent = await prisma.post.findMany({
    where: { status: 'PUBLISHED', id: { not: post.id } },
    orderBy: { publishedAt: 'desc' },
    take: 3,
    select: postCardSelect,
  })
  return { post, recent }
}

export async function getPublicPage(slug: string) {
  const page = await prisma.page.findFirst({ where: { slug, status: 'PUBLISHED' } })
  if (!page) {
    throw new HttpError(404, 'Page not found')
  }
  return page
}

// Titles and slugs of published pages, for the header and footer menus
export function listPublicPageLinks() {
  return prisma.page.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { title: 'asc' },
    select: { title: true, slug: true },
  })
}

// Everything the homepage needs, in one request
export async function getHomeData() {
  const [featured, categories, posts] = await Promise.all([
    prisma.product.findMany({
      where: { status: 'PUBLISHED', isFeatured: true },
      orderBy: { updatedAt: 'desc' },
      take: 8,
      include: productCardInclude,
    }),
    listPublicCategories(),
    prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: 3,
      select: postCardSelect,
    }),
  ])
  return { featured, categories, posts }
}