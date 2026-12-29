/** Searches the index that Pagefind makes from the built pages. Only the parts that match are downloaded. */
type Match = { url: string; title: string; excerpt: string }
type Result = { data: () => Promise<{ meta: { title: string }; sub_results: Match[] }> }
type Pagefind = { debouncedSearch: (query: string) => Promise<{ results: Result[] } | null> }

/** One heading of a page. `excerpt` is HTML, with the words that match in `mark`. */
export type Found = Match & { page: string }

const PAGES_SHOWN = 8
const HEADINGS_PER_PAGE = 2

let index: Promise<Pagefind> | undefined
const openIndex = () => {
  // The file only exists in the built site, so Vite must not look for it
  const address = '/pagefind/pagefind.js'
  index ??= import(/* @vite-ignore */ address).catch((error) => {
    index = undefined
    throw error
  })
  return index!
}

/** Returns nothing when a newer search has replaced this one. */
export async function search(query: string): Promise<Found[] | undefined> {
  const pagefind = await openIndex()
  const answer = await pagefind.debouncedSearch(query)
  if (!answer) return
  const pages = await Promise.all(answer.results.slice(0, PAGES_SHOWN).map(({ data }) => data()))
  return pages.flatMap(({ meta, sub_results }) =>
    sub_results.slice(0, HEADINGS_PER_PAGE).map((match) => ({ ...match, page: meta.title })),
  )
}
