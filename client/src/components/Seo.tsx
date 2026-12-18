type SeoProps = {
  title: string
  description?: string | null
  image?: string | null
  canonical?: string | null
  type?: 'website' | 'article'
}

// React 19 moves these tags into the page head for us
export default function Seo({ title, description, image, canonical, type = 'website' }: SeoProps) {
  const fullTitle = `${title} | Optica`
  return (
    <>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      {canonical && <link rel="canonical" href={canonical} />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:type" content={type} />
      {description && <meta property="og:description" content={description} />}
      {image && <meta property="og:image" content={image} />}
    </>
  )
}