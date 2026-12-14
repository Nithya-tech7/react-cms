// "Classic Round Frame!" -> "classic-round-frame"
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // remove accents
    .replace(/[^a-z0-9]+/g, '-') // anything else becomes a dash
    .replace(/^-+|-+$/g, '') // trim dashes at the ends
    .slice(0, 180)
}

// Adds -2, -3 ... until isTaken() says the slug is free
export async function uniqueSlug(base: string, isTaken: (slug: string) => Promise<boolean>): Promise<string> {
  const root = slugify(base) || 'item'
  let slug = root
  let counter = 2
  while (await isTaken(slug)) {
    slug = `${root}-${counter}`
    counter += 1
  }
  return slug
}