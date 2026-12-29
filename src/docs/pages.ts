import type { MDXContent } from 'mdx/types'

export type Heading = { value: string; depth: number; id?: string; children?: Heading[] }

/** What a file in `content` exports. */
type Page = {
  default: MDXContent
  frontmatter: { title: string; description: string }
  headings: Heading[]
}

const files = import.meta.glob<Page>('./content/**/*.mdx')
const loaded = new Map<string, Promise<Page>>()

/** Returns the same promise every time, so a component can wait for it with `use`. */
export function loadPage(slug: string) {
  const known = loaded.get(slug)
  if (known) return known
  const page = files[`./content/${slug}.mdx`]?.()
  if (page) loaded.set(slug, page)
  return page
}
