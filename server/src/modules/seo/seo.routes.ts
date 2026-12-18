import { Router } from 'express'
import { env } from '../../config/env.js'
import { prisma } from '../../config/prisma.js'

// sitemap.xml and robots.txt for search engines. The site URL is CLIENT_URL,
// because that is where visitors (and Google) see the pages.
export const seoRouter = Router()

type SitemapEntry = { path: string; updatedAt?: Date }

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

seoRouter.get('/sitemap.xml', async (_req, res) => {
  const published = { status: 'PUBLISHED' as const }
  const select = { slug: true, updatedAt: true }
  const [pages, posts, products] = await Promise.all([
    prisma.page.findMany({ where: published, select }),
    prisma.post.findMany({ where: published, select }),
    prisma.product.findMany({ where: published, select }),
  ])

  const entries: SitemapEntry[] = [
    { path: '/' },
    { path: '/shop' },
    { path: '/blog' },
    { path: '/contact' },
    ...pages.map((page) => ({ path: `/${page.slug}`, updatedAt: page.updatedAt })),
    ...posts.map((post) => ({ path: `/blog/${post.slug}`, updatedAt: post.updatedAt })),
    ...products.map((product) => ({ path: `/shop/${product.slug}`, updatedAt: product.updatedAt })),
  ]

  const siteUrl = env.CLIENT_URL.replace(/\/$/, '')
  const urls = entries
    .map((entry) => {
      const lastmod = entry.updatedAt ? `<lastmod>${entry.updatedAt.toISOString().slice(0, 10)}</lastmod>` : ''
      return `  <url><loc>${escapeXml(siteUrl + entry.path)}</loc>${lastmod}</url>`
    })
    .join('\n')

  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
})

seoRouter.get('/robots.txt', (_req, res) => {
  const siteUrl = env.CLIENT_URL.replace(/\/$/, '')
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nDisallow: /login\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
})