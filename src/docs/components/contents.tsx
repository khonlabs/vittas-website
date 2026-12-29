import { useEffect, useState } from 'react'
import type { Heading } from '../pages'

const idsOf = (headings: Heading[]): string[] =>
  headings.flatMap(({ id, children }) => [...(id ? [id] : []), ...idsOf(children ?? [])])

/** The last heading that has passed the top of the screen. */
function useCurrent(headings: Heading[]) {
  const [current, setCurrent] = useState<string>()
  useEffect(() => {
    const ids = idsOf(headings)
    const find = () => {
      const passed = ids.filter((id) => document.getElementById(id)!.getBoundingClientRect().top < 140)
      setCurrent(passed.at(-1))
    }
    find()
    window.addEventListener('scroll', find, { passive: true })
    return () => window.removeEventListener('scroll', find)
  }, [headings])
  return current
}

/** The headings of the page, next to it. */
export function Contents({ headings }: { headings: Heading[] }) {
  const current = useCurrent(headings)
  return (
    <nav className="contents" aria-label="On this page">
      <h2>On this page</h2>
      <Headings headings={headings} current={current} />
    </nav>
  )
}

function Headings({ headings, current }: { headings: Heading[]; current?: string }) {
  return (
    <ul>
      {headings.map(({ id, value, depth, children }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={id === current ? 'location' : undefined}>
            {value}
          </a>
          {children && depth < 3 && <Headings headings={children} current={current} />}
        </li>
      ))}
    </ul>
  )
}
