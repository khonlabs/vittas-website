import { useRef } from 'react'
import { NAVIGATION, pathOf } from '../navigation'
import { DocsLink } from './docs-link'

export const SIDEBAR_ID = 'docs-menu'

/** Stands next to the page. On a narrow screen it is a popover, which needs no script. */
export function Sidebar() {
  const nav = useRef<HTMLElement>(null)
  const close = () => {
    if (nav.current?.matches(':popover-open')) nav.current.hidePopover()
  }

  return (
    <nav ref={nav} id={SIDEBAR_ID} className="sidebar" popover="auto" aria-label="Docs">
      {NAVIGATION.map(({ title, pages }) => (
        <section key={title}>
          <h2>{title}</h2>
          <ul>
            {pages.map(({ slug, label }) => (
              <li key={slug}>
                <DocsLink href={pathOf(slug)} onClick={close}>
                  {label}
                </DocsLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}
