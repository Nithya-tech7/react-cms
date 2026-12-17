import { prisma } from '../../config/prisma.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { HttpError } from '../../utils/HttpError.js'
import { pageMeta, paginate } from '../../utils/common.schema.js'
import { uniqueSlug } from '../../utils/slug.js'
import type { ProductInput, ProductListQuery, ProductUpdate } from './products.schema.js'

const categorySelect = { select: { id: true, name: true, slug: true } } as const

async function productSlug(source: string, exceptId?: number) {
  return uniqueSlug(source, async (slug) => {
    const found = await prisma.product.findUnique({ where: { slug }, select: { id: true } })
    return !!found && found.id !== exceptId
  })
}

export async function listProducts(query: ProductListQuery) {
  const where: Prisma.ProductWhereInput = {
    ...(query.status && { status: query.status }),
    ...(query.search && {
      OR: [{ name: { contains: query.search } }, { sku: { contains: query.search } }],
    }),
    ...(query.categoryId && { categoryId: query.categoryId }),
    ...(query.brand && { brand: query.brand }),
    ...(query.frameShape && { frameShape: query.frameShape }),
    ...(query.featured !== undefined && { isFeatured: query.featured }),
  }
  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      ...paginate(query),
      include: {
        category: categorySelect,
        images: { orderBy: { sortOrder: 'asc' }, take: 1, include: { media: true } }, // first image as thumbnail
      },
    }),
    prisma.product.count({ where }),
  ])
  return { items, meta: pageMeta(query, total) }
}

export async function getProduct(id: number) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: categorySelect, images: { orderBy: { sortOrder: 'asc' }, include: { media: true } } },
  })
  if (!product) {
    throw new HttpError(404, 'Product not found')
  }
  return product
}

// Turns [7, 3, 9] into image rows with sortOrder 0, 1, 2
function imageRows(imageIds: number[]) {
  return imageIds.map((mediaId, index) => ({ mediaId, sortOrder: index }))
}

export async function createProduct(input: ProductInput) {
  const { imageIds, ...data } = input
  const slug = await productSlug(data.slug || data.name)
  const product = await prisma.product.create({
    data: { ...data, slug, images: { create: imageRows(imageIds) } },
  })
  return getProduct(product.id)
}

export async function updateProduct(id: number, input: ProductUpdate) {
  const existing = await getProduct(id)
  // Check the sale price against the saved price when only one of them is sent
  const price = input.price ?? Number(existing.price)
  const salePrice = input.salePrice === undefined ? existing.salePrice && Number(existing.salePrice) : input.salePrice
  if (salePrice != null && salePrice >= price) {
    throw new HttpError(400, 'Sale price must be lower than the price')
  }
  const { imageIds, ...data } = input
  const slug = data.slug !== undefined ? await productSlug(data.slug || data.name || existing.name, id) : undefined
  await prisma.product.update({
    where: { id },
    data: {
      ...data,
      ...(slug && { slug }),
      // When imageIds is sent, replace the whole image list (handles add, remove and reorder)
      ...(imageIds && { images: { deleteMany: {}, create: imageRows(imageIds) } }),
    },
  })
  return getProduct(id)
}

export async function deleteProduct(id: number) {
  await getProduct(id)
  await prisma.product.delete({ where: { id } })
}