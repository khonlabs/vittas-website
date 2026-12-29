import type { MDXContent } from 'mdx/types'
import { use } from 'react'

export type Heading = { value: string; depth: number; id?: string; children?: Heading[] }

/** What a file in `content` exports. */
type Page = {
  default: MDXContent
  frontmatter: { title: string; description: string }
  headings: Heading[]
}

const files = import.meta.glob<Page>('./content/**/*.mdx')
const loading = new Map<string, Promise<Page>>()
const loaded = new Map<string, Page>()

export function loadPage(slug: string) {
  const known = loading.get(slug)
  if (known) return known
  const page = files[`./content/${slug}.mdx`]?.().then((page) => {
    loaded.set(slug, page)
    return page
  })
  if (page) loading.set(slug, page)
  return page
}

/**
 * The page that the route has loaded. Only the first one of a visit can still be on its way, because it came as HTML.
 * The others have to be there at once, or the router looks for the heading in the address before it exists.
 */
export const usePage = (slug: string) => loaded.get(slug) ?? use(loadPage(slug)!)
