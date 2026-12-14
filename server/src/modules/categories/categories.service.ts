import { prisma } from '../../config/prisma.js'
import { HttpError } from '../../utils/HttpError.js'
import { uniqueSlug } from '../../utils/slug.js'
import type { CategoryInput, CategoryUpdate } from './categories.schema.js'

async function categorySlug(source: string, exceptId?: number) {
  return uniqueSlug(source, async (slug) => {
    const found = await prisma.productCategory.findUnique({ where: { slug }, select: { id: true } })
    return !!found && found.id !== exceptId
  })
}

export function listCategories() {
  return prisma.productCategory.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { image: true, _count: { select: { products: true } } },
  })
}

async function getCategory(id: number) {
  const category = await prisma.productCategory.findUnique({ where: { id } })
  if (!category) {
    throw new HttpError(404, 'Category not found')
  }
  return category
}

export async function createCategory(input: CategoryInput) {
  const slug = await categorySlug(input.slug || input.name)
  return prisma.productCategory.create({ data: { ...input, slug } })
}

export async function updateCategory(id: number, input: CategoryUpdate) {
  const existing = await getCategory(id)
  const slug = input.slug !== undefined ? await categorySlug(input.slug || input.name || existing.name, id) : undefined
  return prisma.productCategory.update({ where: { id }, data: { ...input, ...(slug && { slug }) } })
}

export async function deleteCategory(id: number) {
  await getCategory(id)
  // Products in this category are kept; their category becomes empty (onDelete: SetNull)
  await prisma.productCategory.delete({ where: { id } })
}