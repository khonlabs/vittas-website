import { createFileRoute } from '@tanstack/react-router'
import { About } from '~/sections/about'
import { Compare } from '~/sections/compare'
import { Features } from '~/sections/features'
import { Fit } from '~/sections/fit'
import { Footer } from '~/sections/footer'
import { Here } from '~/sections/here'
import { Hero } from '~/sections/hero'
import { Install } from '~/sections/install'
import { Nav } from '~/sections/nav'
import { Numbers } from '~/sections/numbers'
import { Overview } from '~/sections/overview'
import { Trace } from '~/sections/trace'

export const Route = createFileRoute('/')({ component: Page })

function Page() {
  return (
    <>
      <a
        href="#trace"
        className="fixed top-0 left-0 z-30 -translate-y-full bg-primary px-5 py-3 text-primary-foreground focus:translate-y-0"
      >
        Skip the opening
      </a>
      <Nav />
      <main>
        <Hero />
        {/* The failed request of the opening lies here as a line */}
        <div aria-hidden className="h-2 bg-critical" />
        <Trace />
        <Overview />
        <Features />
        <Install />
        <Fit />
        <Compare />
        <Numbers />
        <Here />
        <About />
      </main>
      <Footer />
    </>
  )
}
