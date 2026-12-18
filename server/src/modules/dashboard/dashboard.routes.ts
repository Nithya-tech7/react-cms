import { Router } from 'express'
import { prisma } from '../../config/prisma.js'
import { requireAuth } from '../../middleware/requireAuth.js'

export const dashboardRouter = Router()

// Counts and recent activity for the admin home page. Any logged-in role.
dashboardRouter.get('/', requireAuth, async (req, res) => {
  const user = req.user!
  // Authors only see their own posts in "Recent posts"
  const myPosts = user.role === 'AUTHOR' ? { authorId: user.id } : {}

  const [productGroups, postGroups, pageGroups, media, users, newEnquiries, recentPosts, recentProducts] = await Promise.all([
    prisma.product.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.post.groupBy({ by: ['status'], _count: { _all: true }, where: myPosts }),
    prisma.page.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.media.count(),
    prisma.user.count(),
    prisma.enquiry.count({ where: { isRead: false } }),
    prisma.post.findMany({
      where: myPosts,
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: { id: true, title: true, status: true, updatedAt: true, author: { select: { name: true } } },
    }),
    prisma.product.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: { id: true, name: true, status: true, updatedAt: true },
    }),
  ])

  // [{ status: 'DRAFT', _count: { _all: 2 } }, ...] -> { total, published, draft }
  const tally = (groups: { status: string; _count: { _all: number } }[]) => {
    const published = groups.find((group) => group.status === 'PUBLISHED')?._count._all ?? 0
    const draft = groups.find((group) => group.status === 'DRAFT')?._count._all ?? 0
    return { total: published + draft, published, draft }
  }

  res.json({
    counts: {
      products: tally(productGroups),
      posts: tally(postGroups),
      pages: tally(pageGroups),
      media,
      users,
      newEnquiries,
    },
    recentPosts,
    recentProducts,
  })
})