import { useParams } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { firstOf, HOME, type Page, pathOf, sectionOf, SECTIONS } from '../navigation'
import { DocsLink } from './docs-link'
import { Logo } from './logo'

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
        {section.groups.map((group) => (
          <section key={group.title}>
            <h2>{group.title}</h2>
            {'lists' in group ? (
              group.lists.map(({ title, pages }) => (
                <section key={title}>
                  <h3>{title}</h3>
                  <PageLinks pages={pages} onOpen={close} />
                </section>
              ))
            ) : (
              <PageLinks pages={group.pages} onOpen={close} />
            )}
          </section>
        ))}
      </div>
    </nav>
  )
}

function PageLinks({ pages, onOpen }: { pages: Page[]; onOpen: () => void }) {
  return (
    <ul>
      {pages.map(({ slug, label }) => (
        <li key={slug}>
          <DocsLink href={pathOf(slug)} onClick={onOpen}>
            <Logo slug={slug} />
            {label}
          </DocsLink>
        </li>
      ))}
    </ul>
  )
}
