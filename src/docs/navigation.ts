/** The order of the docs. Every page in `content` has one place here. */
type Entry = {
  /** The path of its file in `content`, and the end of its address. */
  slug: string
  /** Its name in the menu. */
  label: string
}

export const NAVIGATION: { title: string; pages: Entry[] }[] = []

export const HOME = 'index'
export const PAGES = NAVIGATION.flatMap(({ pages }) => pages)

export const pathOf = (slug: string) => (slug === HOME ? '/docs' : `/docs/${slug}`)

/** The pages before and after this one. */
export function around(slug: string) {
  const index = PAGES.findIndex((page) => page.slug === slug)
  return { previous: PAGES[index - 1], next: PAGES[index + 1] }
}
