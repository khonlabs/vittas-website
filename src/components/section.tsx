import type { ReactNode } from 'react'

/** The order of the page. Each heading draws its section as one step of a trace, at its place in this list. */
const STEPS = [
  'trace',
  'overview',
  'features',
  'install',
  'fit',
  'compare',
  'numbers',
  'here',
  'about',
] as const

type SectionProps = {
  id: (typeof STEPS)[number]
  title: string
  /** One or two sentences under the title. */
  lead?: ReactNode
  /** Sits next to the title on a wide screen. */
  aside?: ReactNode
  children: ReactNode
}

export function Section({ id, title, lead, aside, children }: SectionProps) {
  const place = STEPS.indexOf(id)
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t">
      <div className="rails">
        <div aria-hidden className="relative h-2 border-b">
          <span
            className="absolute inset-y-0 bg-foreground"
            style={{ left: `${(place / STEPS.length) * 100}%`, width: `${100 / STEPS.length}%` }}
          />
        </div>
        <header className="gutter grid gap-x-10 gap-y-6 pt-14 pb-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:pt-24 lg:pb-14">
          <div>
            <h2
              id={`${id}-title`}
              className="max-w-[20ch] text-[clamp(1.85rem,4vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.05em]"
            >
              {title}
            </h2>
            {lead && <p className="mt-5 max-w-[38rem] text-[15px] leading-7">{lead}</p>}
          </div>
          {aside}
        </header>
        {children}
      </div>
    </section>
  )
}

/** Marks data that comes from the sample system, so nobody takes it for a customer. */
export function SampleTag() {
  return (
    <span className="justify-self-start border px-2 py-1 text-xs whitespace-nowrap text-muted-foreground">
      Sample data
    </span>
  )
}
