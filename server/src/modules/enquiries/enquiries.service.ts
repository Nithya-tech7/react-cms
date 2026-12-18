import { prisma } from '../../config/prisma.js'
import { HttpError } from '../../utils/HttpError.js'
import type { EnquiryInput, EnquiryListQuery } from './enquiries.schema.js'

export async function createEnquiry(input: EnquiryInput) {
  // A bot filled in the hidden field: pretend it worked, but save nothing
  if (input.website) {
    return
  }

  // Link it to the product if the slug matches a published one
  const product = input.productSlug
    ? await prisma.product.findFirst({ where: { slug: input.productSlug, status: 'PUBLISHED' }, select: { id: true } })
    : null

  await prisma.enquiry.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      message: input.message,
      productId: product?.id,
    },
  })
}

export async function listEnquiries(query: EnquiryListQuery) {
  const where = query.unread ? { isRead: false } : {}
  const [items, total, unread] = await Promise.all([
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { product: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.enquiry.count({ where }),
    prisma.enquiry.count({ where: { isRead: false } }),
  ])
  return {
    items,
    meta: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize), unread },
  }
}

async function ensureExists(id: number) {
  const enquiry = await prisma.enquiry.findUnique({ where: { id }, select: { id: true } })
  if (!enquiry) {
    throw new HttpError(404, 'Enquiry not found')
  }
}

export async function setEnquiryRead(id: number, isRead: boolean) {
  await ensureExists(id)
  return prisma.enquiry.update({ where: { id }, data: { isRead } })
}

export async function deleteEnquiry(id: number) {
  await ensureExists(id)
  await prisma.enquiry.delete({ where: { id } })
}