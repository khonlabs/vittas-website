import { createFileRoute, Outlet } from '@tanstack/react-router'
import { BrandMark } from '~/components/brand-mark'
import { Search } from '~/docs/components/search'
import { Sidebar, SIDEBAR_ID } from '~/docs/components/sidebar'
import { TabChoice } from '~/docs/components/tabs'
import { LINKS } from '~/site'
import css from '~/docs/docs.css?url'

export const Route = createFileRoute('/docs')({
  head: () => ({ links: [{ rel: 'stylesheet', href: css }] }),
  component: DocsLayout,
})

function DocsLayout() {
  return (
    <div className="docs">
      <a className="skip" href="#content">
        Skip to the page
      </a>
      <header className="docs-top">
        <button type="button" className="menu-open" popoverTarget={SIDEBAR_ID}>
          Menu
        </button>
        {/* The film picks how it is shown while its page loads, so this has to be a real visit */}
        <a className="brand" href="/" aria-label="Vittas, to the start">
          <BrandMark />
          Vittas
        </a>
        <Search />
        <a className="github" href={LINKS.github}>
          GitHub
        </a>
        <a className="button edge" href={LINKS.app}>
          Open app
        </a>
      </header>
      <div className="docs-body">
        <Sidebar />
        <TabChoice>
          <Outlet />
        </TabChoice>
      </div>
    </div>
  )
}
