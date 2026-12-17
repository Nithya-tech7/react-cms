import { deleteImage, uploadImage } from '../../config/cloudinary.js'
import { prisma } from '../../config/prisma.js'
import type { Prisma } from '../../generated/prisma/client.js'
import type { Role } from '../../generated/prisma/enums.js'
import { HttpError } from '../../utils/HttpError.js'
import { pageMeta, paginate } from '../../utils/common.schema.js'
import type { MediaListQuery, MediaUpdate } from './media.schema.js'

type CurrentUser = { id: number; role: Role }

const uploadedBySelect = { select: { id: true, name: true } } as const

export async function listMedia(query: MediaListQuery) {
  const where: Prisma.MediaWhereInput = query.search ? { altText: { contains: query.search } } : {}
  const [items, total] = await Promise.all([
    prisma.media.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      ...paginate(query),
      include: { uploadedBy: uploadedBySelect },
    }),
    prisma.media.count({ where }),
  ])
  return { items, meta: pageMeta(query, total) }
}

export async function createMedia(file: Express.Multer.File | undefined, altText: string | undefined, user: CurrentUser) {
  if (!file) {
    throw new HttpError(400, 'Choose an image to upload')
  }
  const result = await uploadImage(file.buffer)
  return prisma.media.create({
    data: {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      altText: altText?.trim() || null,
      uploadedById: user.id,
    },
    include: { uploadedBy: uploadedBySelect },
  })
}

// Admins and editors can change any image; authors only their own uploads
async function getEditableMedia(id: number, user: CurrentUser) {
  const media = await prisma.media.findUnique({ where: { id } })
  if (!media) {
    throw new HttpError(404, 'Image not found')
  }
  if (user.role === 'AUTHOR' && media.uploadedById !== user.id) {
    throw new HttpError(403, 'You can only change images you uploaded')
  }
  return media
}

export async function updateMedia(id: number, input: MediaUpdate, user: CurrentUser) {
  await getEditableMedia(id, user)
  return prisma.media.update({ where: { id }, data: input, include: { uploadedBy: uploadedBySelect } })
}

export async function deleteMedia(id: number, user: CurrentUser) {
  const media = await getEditableMedia(id, user)
  // Database first: product links are removed, post covers and category images become empty
  await prisma.media.delete({ where: { id } })
  try {
    await deleteImage(media.publicId)
  } catch (error) {
    // The database row is gone either way; a leftover file on Cloudinary is harmless
    console.error('Cloudinary delete failed', error)
  }
}