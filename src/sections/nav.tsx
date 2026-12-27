import { useState } from 'react'
import { BrandMark } from '~/components/brand-mark'
import { CloseIcon, GitHubIcon, MenuIcon } from '~/components/icons'
import { LINKS } from '~/site'

const PAGES = [
  { label: 'Features', href: '#features' },
  { label: "Who it's for", href: '#fit' },
  { label: 'Compare', href: '#compare' },
  { label: 'About', href: '#about' },
  { label: 'Docs', href: LINKS.docs },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="fixed inset-x-0 top-0 z-20 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-(--nav) w-full max-w-[82rem] items-stretch border-border min-[82rem]:border-x">
        <a
          href="#top"
          className="flex items-center gap-2.5 px-5 text-[15px] font-medium text-foreground lg:px-6"
        >
          <BrandMark className="size-6" /> Vitthas
        </a>
        <nav aria-label="Main" className="ml-auto hidden md:flex">
          {PAGES.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="flex items-center border-l px-5 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:px-6"
            >
              {label}
            </a>
          ))}
          <a
            href={LINKS.github}
            className="flex items-center gap-2.5 border-l px-5 text-[13px] text-foreground transition-colors hover:bg-muted lg:px-6"
          >
            <GitHubIcon /> GitHub
          </a>
        </nav>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? 'Close the menu' : 'Open the menu'}
          onClick={() => setOpen(!open)}
          className="ml-auto grid w-(--nav) place-items-center border-l text-foreground md:hidden"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      <nav id="menu" aria-label="Main" hidden={!open} className="border-t bg-background md:hidden">
        {[...PAGES, { label: 'GitHub', href: LINKS.github }].map(({ label, href }) => (
          <a
            key={label}
            href={href}
            onClick={() => setOpen(false)}
            className="block border-b px-5 py-4 text-[15px] text-foreground last:border-b-0"
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}
