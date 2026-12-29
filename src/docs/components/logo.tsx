import type { CSSProperties } from 'react'

const LOGOS = import.meta.glob<string>('../logos/*.svg', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
})

/** The logo of the framework that a page is about. Its file has the name of the page. */
export function Logo({ slug }: { slug: string }) {
  const url = LOGOS[`../logos/${slug.replace('sdks/', '')}.svg`]
  return url && <span aria-hidden className="logo" style={{ '--logo': `url(${url})` } as CSSProperties} />
}
