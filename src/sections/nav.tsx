import { useEffect, useState } from 'react'
import { BrandMark } from '~/components/brand-mark'
import { LINKS } from '~/site'

export function Nav() {
  const [onPaper, setOnPaper] = useState(false)
  useEffect(() => {
    // The bar turns white while the white part of the page is behind it
    const watch = new IntersectionObserver(([{ isIntersecting }]) => setOnPaper(isIntersecting), {
      rootMargin: '-5% 0px -94% 0px',
    })
    watch.observe(document.getElementById('paper')!)
    return () => watch.disconnect()
  }, [])

  return (
    <header className={onPaper ? 'top on-paper' : 'top'}>
      <a className="brand" href="#film" aria-label="Vittas, back to the start">
        <BrandMark />
        Vittas
      </a>
      <nav aria-label="Main">
        <a href="#requests" className="scripted">
          Try it
        </a>
        <a href="#frameworks">Frameworks</a>
        <a href="#install">Install</a>
        <a href={LINKS.docs}>Docs</a>
      </nav>
      <a className="button line" href={LINKS.app}>
        Open app
      </a>
    </header>
  )
}
