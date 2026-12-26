import { BrandMark } from '~/components/brand-mark'
import { LinkButton } from '~/components/button'
import { LINKS } from '~/site'

const PAGES = [
  { label: 'GitHub', href: LINKS.github },
  { label: 'Docs', href: LINKS.docs },
  { label: 'Releases', href: LINKS.releases },
  { label: 'Report a problem', href: LINKS.issues },
  { label: 'MIT license', href: LINKS.license },
]

export function Footer() {
  return (
    <footer className="border-t">
      <div className="rails overflow-hidden">
        <div className="gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-8 pt-16 pb-14 lg:pt-28 lg:pb-20">
          <p className="max-w-[18ch] text-[clamp(1.85rem,4vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.05em] text-balance text-foreground">
            Something will break. Know why.
          </p>
          <LinkButton look="solid" href="#install">
            Install with Docker
          </LinkButton>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap border-t">
          {PAGES.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="border-r px-5 py-4 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground max-sm:w-1/2 max-sm:border-b sm:px-7"
            >
              {label}
            </a>
          ))}
        </nav>
        <Wordmark />
      </div>
    </footer>
  )
}

/** The name as wide as the page, cut off by its lower edge. */
function Wordmark() {
  return (
    <div aria-hidden className="border-t select-none">
      <div className="flex items-center gap-[1.5vw] px-[2vw] pt-[2.5vw] text-[min(17.5vw,15rem)] leading-[0.8] font-medium tracking-[-0.08em] text-muted">
        <BrandMark className="size-[0.82em] shrink-0" />
        <span className="-mb-[0.1em]">Vitthas</span>
      </div>
    </div>
  )
}
