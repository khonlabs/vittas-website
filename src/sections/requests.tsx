import { type CSSProperties, useEffect, useRef, useState } from 'react'
import type { SampleRequest } from '~/data/requests'
import { formatMs, ownTimes } from '~/data/steps'
import { clamp } from '~/scene/math'
import { type Kind, type Pick, type River, startRiver } from '~/scene/river'

const PICKS: { kind: Kind; label: string; look: string }[] = [
  { kind: 'failed', label: 'Show me a failed one', look: 'ink' },
  { kind: 'slow', label: 'Show me a slow one', look: 'edge' },
  { kind: 'any', label: 'Surprise me', look: 'edge' },
]

const wantsCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Sample traffic to pick a request from, and look inside. */
export function Requests() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const room = useRef<HTMLDivElement>(null)
  const river = useRef<River>(undefined)
  const opener = useRef<HTMLElement>(undefined)
  const [pick, setPick] = useState<Pick>()

  useEffect(() => {
    const started = startRiver(canvas.current!, wantsCalm(), setPick)
    river.current = started
    return () => started.stop()
  }, [])

  const close = () => {
    setPick(undefined)
    river.current?.release()
    opener.current?.focus({ preventScroll: true })
    opener.current = undefined
  }

  const show = (kind: Kind, button: HTMLElement) => {
    river.current?.pick(kind)
    opener.current = button
    const { top, bottom } = room.current!.getBoundingClientRect()
    if (top < 0 || bottom > window.innerHeight)
      room.current!.scrollIntoView({ behavior: wantsCalm() ? 'instant' : 'smooth' })
  }

  return (
    <section id="requests" className="scripted">
      <div className="head">
        <h2>Pick a request and look inside.</h2>
        <p>
          This is sample traffic from the simulator we test Vittas with. Click any request to see where its
          time went, or what broke it.
        </p>
        <p className="actions">
          {PICKS.map(({ kind, label, look }) => (
            <button
              key={kind}
              type="button"
              className={`button ${look}`}
              onClick={({ currentTarget }) => show(kind, currentTarget)}
            >
              {label}
            </button>
          ))}
        </p>
      </div>
      <div className="river" ref={room}>
        <canvas ref={canvas} aria-hidden />
        {pick && (
          <>
            {/* A click beside the panel closes it. The keyboard has Escape and the button for that */}
            <div className="beside" aria-hidden onClick={close} />
            <Opened key={pick.request.path + pick.left} pick={pick} onClose={close} />
          </>
        )}
      </div>
    </section>
  )
}

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

function Opened({ pick, onClose }: { pick: Pick; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  const { method, path, status, duration, steps, failure } = pick.request

  useEffect(() => {
    const leave = ({ key }: KeyboardEvent) => key === 'Escape' && onClose()
    window.addEventListener('keydown', leave)
    return () => window.removeEventListener('keydown', leave)
  }, [onClose])

  useEffect(() => {
    const box = panel.current!
    box.focus({ preventScroll: true })
    if (wantsCalm()) return
    // The panel starts as the bar that was picked
    const [left, top] = [box.offsetLeft, box.offsetTop]
    const inset = [
      pick.top - top,
      left + box.offsetWidth - (pick.left + pick.width),
      top + box.offsetHeight - (pick.top + pick.height),
      pick.left - left,
    ]
    box.animate(
      [
        {
          clipPath: `inset(${inset.map((value) => `${Math.max(0, value)}px`).join(' ')})`,
          backgroundColor: failure ? '#ff2d14' : '#0b0b0b',
        },
        { clipPath: 'inset(0px)', backgroundColor: '#ffffff' },
      ],
      { duration: 520, easing: EASE },
    )
    box.querySelectorAll('.steps li').forEach((row, index) => {
      const timing = { duration: 460, delay: 130 + index * 26, easing: EASE, fill: 'backwards' } as const
      row.animate([{ opacity: 0 }, { opacity: 1 }], timing)
      row.querySelector('i')!.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], timing)
    })
  }, [pick, failure])

  const callers = failure ? callersOf(pick.request, failure.step) : undefined
  return (
    <div ref={panel} className="opened" role="region" aria-label="The request you picked" tabIndex={-1}>
      <header>
        <h3>
          {method} {path}
        </h3>
        <p>
          {status} in {formatMs(duration)}
        </p>
        <button type="button" className="close" onClick={onClose}>
          Close
        </button>
      </header>
      <Summary request={pick.request} />
      <ol className="steps" style={{ '--count': steps.length } as CSSProperties}>
        {steps.map((step, index) => (
          <li
            key={`${step.name} ${step.start} ${step.depth}`}
            className={
              index === failure?.step ? 'failed' : callers && !callers.has(index) ? 'aside' : undefined
            }
            style={
              {
                '--depth': step.depth,
                '--from': `${clamp(step.start / duration) * 100}%`,
                '--long': `${clamp(step.duration / duration) * 100}%`,
              } as CSSProperties
            }
          >
            <span className="name" title={step.name}>
              {step.name}
            </span>
            <span className="track">
              <i />
            </span>
            <span className="time">{formatMs(step.duration)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** What Vittas would say about the request. */
function Summary({ request: { steps, failure, duration } }: { request: SampleRequest }) {
  if (failure) {
    const { name, service } = steps[failure.step]
    return (
      <>
        <p className="summary">
          <b>{name}</b> broke in {service}, at <b>{failure.line}</b>.
        </p>
        <p className="problem">{failure.error}</p>
      </>
    )
  }
  const own = ownTimes(steps)
  const slowest = own.indexOf(Math.max(...own))
  const { name, service } = steps[slowest]
  return (
    <p className="summary">
      The slowest step was <b>{name}</b> in {service}. It took {formatMs(own[slowest])} of the{' '}
      {formatMs(duration)} on its own.
    </p>
  )
}

/** The steps that a step was called through. */
function callersOf({ steps }: SampleRequest, step: number) {
  const callers = new Set<number>()
  let depth = steps[step].depth
  for (let index = step; index >= 0; index--)
    if (steps[index].depth < depth) {
      callers.add(index)
      depth = steps[index].depth
    }
  return callers
}
