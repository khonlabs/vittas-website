import { Actions } from '~/components/actions'
import { LINKS } from '~/site'

const PAGES = [
  { label: 'Quickstart', href: LINKS.quickstart },
  { label: 'SDKs', href: `${LINKS.sdks}/overview` },
  { label: 'AI assistants', href: LINKS.assistants },
  { label: 'GitHub', href: LINKS.github },
]

/** The page ends where it began, but calm. */
export function End() {
  return (
    <footer id="end">
      <div className="numerals" aria-hidden>
        <span>200</span>
      </div>
      <div className="last">
        <h2>Get back to 200.</h2>
        <Actions />
      </div>
      <div className="foot">
        <p>The requests, code and deploys on this page are sample data.</p>
        <nav aria-label="More">
          {PAGES.map(({ label, href }) => (
            <a key={label} href={href}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
