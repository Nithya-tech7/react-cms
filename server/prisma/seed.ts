import bcrypt from 'bcryptjs'
import { prisma } from '../src/config/prisma.js'

async function main() {
  const passwordHash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD ?? 'Admin@123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@optica.test' },
    update: {},
    create: { name: 'Site Admin', email: 'admin@optica.test', passwordHash, role: 'ADMIN' },
  })

  const categories = [
    { name: 'Eyeglasses', slug: 'eyeglasses', sortOrder: 1 },
    { name: 'Sunglasses', slug: 'sunglasses', sortOrder: 2 },
    { name: 'Kids', slug: 'kids', sortOrder: 3 },
  ]
  for (const category of categories) {
    await prisma.productCategory.upsert({ where: { slug: category.slug }, update: {}, create: category })
  }

  const eyeglasses = await prisma.productCategory.findUniqueOrThrow({ where: { slug: 'eyeglasses' } })
  const sunglasses = await prisma.productCategory.findUniqueOrThrow({ where: { slug: 'sunglasses' } })

  const products = [
    { name: 'Classic Round Frame', slug: 'classic-round-frame', price: 2499, brand: 'Optica', frameShape: 'Round', frameColor: 'Black', categoryId: eyeglasses.id, isFeatured: true },
    { name: 'Aviator Gold', slug: 'aviator-gold', price: 3299, salePrice: 2799, brand: 'Optica', frameShape: 'Aviator', frameColor: 'Gold', categoryId: sunglasses.id, isFeatured: true },
    { name: 'Square Tortoise', slug: 'square-tortoise', price: 1999, brand: 'Optica', frameShape: 'Square', frameColor: 'Tortoise', categoryId: eyeglasses.id, isFeatured: false },
  ]
  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: { ...product, status: 'PUBLISHED', description: `${product.name} with lightweight frames.` },
    })
  }

  await prisma.page.upsert({
    where: { slug: 'about' },
    update: {},
    create: { title: 'About us', slug: 'about', content: '<p>We make eyewear you will love.</p>', status: 'PUBLISHED', authorId: admin.id },
  })

  console.log('Seed complete. Admin login: admin@optica.test / Admin@123')
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())