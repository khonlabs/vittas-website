import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { BRAND_PATH } from '~/components/brand-mark'
import { LinkButton } from '~/components/button'
import { GitHubIcon } from '~/components/icons'
import { type SceneState, startScene, type Story } from '~/scene/scene'
import { LINKS } from '~/site'

const between = (from: number, to: number, value: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)))

/** What the scene shows at each point of the scroll, from 0 to 1. */
const storyAt = (progress: number): Story => ({
  scatter: between(0.03, 0.4, progress),
  focus: between(0.5, 0.7, progress),
  open: between(0.8, 0.98, progress),
})

/** Where the opening is one still screen: without motion, and on a phone on its side, which can't fit the text. */
const STILL = '(prefers-reduced-motion: reduce), (height < 34rem)'

const FACTS = ['MIT license', 'On your own server', 'TypeScript, Go, Java', 'Any OpenTelemetry app']

/**
 * The opening of the page. The logo is built from the steps of traces. Scrolling takes it apart into passing requests,
 * finds the one that failed, and opens that one into the trace of the next section.
 */
export function Hero() {
  const track = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [scene, setScene] = useState<SceneState | 'waiting'>('waiting')
  const [textIsAway, setTextIsAway] = useState(false)

  useEffect(() => {
    const element = track.current
    if (!element || !canvas.current) return
    const still = matchMedia(STILL)
    let progress = 0
    const measure = () => {
      const { top, height } = element.getBoundingClientRect()
      const distance = height - window.innerHeight
      progress = still.matches || distance <= 0 ? 0 : Math.min(1, Math.max(0, -top / distance))
      element.style.setProperty('--p', progress.toFixed(4))
      setTextIsAway(progress > 0.13)
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    const destroy = startScene({
      canvas: canvas.current,
      story: () => storyAt(progress),
      still: still.matches,
      onState: setScene,
    })
    return () => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
      destroy?.()
    }
  }, [])

  return (
    <section ref={track} id="top" data-scene={scene} className="story">
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-hidden">
        <canvas
          ref={canvas}
          aria-hidden
          className={`absolute inset-0 size-full transition-opacity duration-700 ${scene === 'running' ? '' : 'opacity-0'}`}
        />
        <StillLogo />

        <div inert={textIsAway} className="story-intro relative flex h-full flex-col">
          <div className="gutter mx-auto flex w-full max-w-[82rem] flex-1 flex-col justify-end pt-(--nav) pb-10 lg:justify-center lg:pb-0">
            <h1 className="text-[clamp(2.5rem,6.1vw,6.25rem)] leading-[0.98] font-medium tracking-[-0.055em]">
              Find out why
              <br />
              your backend
              <br />
              <Broken>broke.</Broken>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[15px] leading-7 text-body lg:mt-8 lg:text-base">
              Vitthas reads the traces of your app and names the request that failed, the step it failed in,
              and the deploy it started with.
            </p>
            <div className="mt-7 flex flex-wrap gap-2 sm:gap-3 lg:mt-9">
              <LinkButton look="solid" href="#install">
                Install with Docker
              </LinkButton>
              <LinkButton href={LINKS.github}>
                <GitHubIcon /> View on GitHub
              </LinkButton>
            </div>
          </div>
          {/* A short phone needs the room for the logo */}
          <ul className="rails facts [@media(width<64rem)_and_(height<46rem)]:hidden grid shrink-0 grid-cols-2 bg-background/70 text-xs text-muted-foreground lg:grid-cols-4">
            {FACTS.map((fact) => (
              <li
                key={fact}
                className="border-border px-5 py-3.5 even:border-l max-lg:nth-[n+3]:border-t lg:px-6 lg:py-4 lg:not-first:border-l"
              >
                {fact}
              </li>
            ))}
          </ul>
        </div>

        <Caption from={0.27} to={0.52} title="Every request leaves a trace." className="bottom-0 pb-[14svh]">
          Each bar is one request on its way through your app. Vitthas counts all of them, even the ones it
          doesn't keep.
        </Caption>
        <Caption from={0.62} to={1.2} title="One of them broke." className="top-[16svh]">
          The status code says that it failed. The trace says where and why.
        </Caption>
      </div>
    </section>
  )
}

/** A word cut in two, with the lower half moved to the side. */
function Broken({ children }: { children: string }) {
  return (
    <span className="broken" data-text={children}>
      <span>{children}</span>
    </span>
  )
}

function Caption({
  from,
  to,
  title,
  className,
  children,
}: {
  from: number
  to: number
  title: string
  className: string
  children: string
}) {
  return (
    <div
      className={`story-caption gutter pointer-events-none absolute inset-x-0 mx-auto w-full max-w-[82rem] ${className}`}
      style={{ '--from': from, '--to': to } as CSSProperties}
    >
      <p className="text-[clamp(1.9rem,4.4vw,4.25rem)] leading-[1.05] font-medium tracking-[-0.05em] text-foreground">
        {title}
      </p>
      <p className="mt-4 max-w-[32rem] text-[15px] leading-7">{children}</p>
    </div>
  )
}

/** Stands in for the scene in browsers without WebGL 2 or scripts. */
function StillLogo() {
  return (
    <svg
      aria-hidden
      viewBox="-1 1 26 22"
      className="still-logo absolute top-1/2 right-[4%] w-[46%] -translate-y-1/2 max-lg:top-[8%] max-lg:right-1/2 max-lg:w-[70%] max-lg:translate-x-1/2 max-lg:translate-y-0"
    >
      <defs>
        <pattern id="steps" width="7" height="0.5" patternUnits="userSpaceOnUse">
          <path d="M0 0h4.4v.36H0zM4.6 0h2.3v.36H4.6z" fill="var(--bar)" />
        </pattern>
      </defs>
      <path d={BRAND_PATH} fill="url(#steps)" />
    </svg>
  )
}
