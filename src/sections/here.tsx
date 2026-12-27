import { useEffect, useState } from 'react'
import { Section } from '~/components/section'
import { useSeen } from '~/components/use-seen'
import { readPageLoad } from '~/data/page-load'
import { formatMs } from '~/data/trace'

export function Here() {
  const [load, setLoad] = useState<ReturnType<typeof readPageLoad>>()
  const [rows, seen] = useSeen<HTMLOListElement>()
  useEffect(() => {
    // The numbers are complete one task after the load event
    let timer: ReturnType<typeof setTimeout>
    const read = () => {
      timer = setTimeout(() => setLoad(readPageLoad()))
    }
    if (document.readyState === 'complete') read()
    else window.addEventListener('load', read)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('load', read)
    }
  }, [])

  return (
    <Section
      id="here"
      title="This page was a request too."
      lead="Yours, a moment ago. Your browser measured it, and nothing on this page is sent anywhere."
      aside={
        load && (
          <p className="text-[clamp(1.85rem,4vw,3.5rem)] leading-none font-medium tracking-[-0.05em] text-foreground tabular-nums">
            {formatMs(load.total)}
          </p>
        )
      }
    >
      <div className="min-h-72 border-t">
        {load ? (
          <ol ref={rows} data-seen={seen} className="trace-rows py-2 text-xs">
            {[
              {
                name: 'GET /',
                detail: 'this page',
                layer: 'request',
                start: 0,
                duration: load.total,
              } as const,
              ...load.parts,
            ].map(({ name, detail, layer, start, duration }, index) => (
              <li
                key={`${name} ${start}`}
                className="grid grid-cols-[minmax(0,1fr)_4.75rem] items-center sm:grid-cols-[minmax(0,34%)_minmax(0,1fr)_5.5rem]"
              >
                <span className="flex h-7 min-w-0 items-center gap-3 px-5 sm:h-9 sm:px-7">
                  <span className={`truncate text-foreground ${index > 0 ? 'pl-3' : ''}`}>{name}</span>
                  <span className="ml-auto shrink-0 text-muted-foreground">{detail}</span>
                </span>
                <span
                  aria-hidden
                  className="relative h-full max-sm:col-span-2 max-sm:row-start-2 max-sm:mx-5 max-sm:mb-1.5 max-sm:h-2.5"
                >
                  <span
                    className={`trace-bar ${index === 0 ? 'trace-bar-hollow' : ''}`}
                    data-layer={layer}
                    style={{
                      left: `${(start / load.total) * 100}%`,
                      width: `${Math.min(100 - (start / load.total) * 100, (duration / load.total) * 100)}%`,
                      transitionDelay: `${index * 60}ms`,
                    }}
                  />
                </span>
                <span className="pr-5 text-right whitespace-nowrap tabular-nums">{formatMs(duration)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="gutter py-8 text-[13px] text-muted-foreground">
            Your browser doesn't share how the page loaded.
          </p>
        )}
      </div>
    </Section>
  )
}
