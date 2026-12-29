import { useParams } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { firstOf, HOME, pathOf, sectionOf, SECTIONS } from '../navigation'
import { DocsLink } from './docs-link'

export const SIDEBAR_ID = 'docs-menu'

/** Stands next to the page. On a narrow screen it is a popover, which needs no script. */
export function Sidebar() {
  const nav = useRef<HTMLElement>(null)
  const { _splat } = useParams({ strict: false })
  const section = sectionOf(_splat || HOME)

  // The menu is longer than the screen, so the page can be far down in it
  useEffect(() => {
    nav.current!.querySelector('.menu-pages [aria-current]')?.scrollIntoView({ block: 'nearest' })
  }, [section])

  const close = () => {
    if (nav.current!.matches(':popover-open')) nav.current!.hidePopover()
  }

  return (
    <nav ref={nav} id={SIDEBAR_ID} className="sidebar" popover="auto" aria-label="Docs">
      <ul className="menu-sections">
        {SECTIONS.map((one) => (
          <li key={one.title}>
            <DocsLink href={pathOf(firstOf(one).slug)} data-current={one === section || undefined}>
              {one.title}
            </DocsLink>
          </li>
        ))}
      </ul>
      <div className="menu-pages">
        {section.groups.map(({ title, pages }) => (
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
      </div>
    </nav>
  )
}
