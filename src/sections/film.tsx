import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { Actions } from '~/components/actions'
import { formatMs, type Layer, type Step } from '~/data/steps'
import { LAST, TRACE, TRACE_LENGTH } from '~/data/trace'
import { type Stage, startStage } from '~/scene/stage'
import { CHAPTERS } from '~/scene/story'

/** What a kind of step does, for someone who doesn't know the framework. */
const LAYERS: Record<Layer, (step: Step) => string> = {
  request: ({ service }) =>
    `The ${service} service gets the request. Its time covers everything that happens in there.`,
  middleware: () => 'Middleware. It runs before your own code does.',
  guard: () => 'A guard. It decides whether the request is allowed in.',
  pipe: () => 'A pipe. It checks the input and converts it.',
  handler: () => 'The route handler. This is where your own code takes over.',
  provider: () => 'A method in one of your services.',
  external: () => 'A call to another backend. The trace follows it there.',
  db: () => 'A database query.',
}

const CODE = [
  { line: 46, text: 'applyCoupon(total: number, code: string) {' },
  { line: 47, text: '  const campaign = this.campaigns.get(code)!' },
  { line: 48, text: '  return total * (1 - campaign.discountRate)' },
  { line: 49, text: '}' },
]

/** One failed request, from the outside to the line that broke. The page scrolls the camera through it. */
export function Film() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<Stage>(undefined)
  const [step, setStep] = useState(0)
  const [chapter, setChapter] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [sound, setSound] = useState(false)

  useEffect(() => {
    const started = startStage(
      { canvas: canvas.current!, film: section.current!, end: document.getElementById('end')! },
      { onStep: setStep, onChapter: setChapter, onPlay: setPlaying },
    )
    stage.current = started
    return started?.stop
  }, [])

  const now = TRACE[step]
  return (
    <section id="film" ref={section} aria-label="A failed request, from the 500 to the line of code">
      <canvas id="scene" ref={canvas} aria-hidden />
      <div className="stage">
        <div className="scrim" aria-hidden />

        <div className="caption front" data-chapter="front">
          <div className="numerals" aria-hidden>
            <span>500</span>
          </div>
          <h1>Find out why your backend broke.</h1>
          <div className="lead">
            <p>
              Vittas follows every request through your backend. When one fails, you see which step failed,
              the line of code behind it, and the deploy it started with.
            </p>
            <Actions />
          </div>
        </div>

        <div className="caption" data-chapter="traffic">
          <h2>Every bar is a request.</h2>
          <p>
            Vittas counts all of them, and keeps the full story of the ones that fail or run slow. You don't
            have to dig through the rest.
          </p>
        </div>

        <div className="caption" data-chapter="caught">
          <h2>This one failed.</h2>
          <p>
            Someone tried to place an order and got a 500 instead. Let's stop time here and take a closer
            look.
          </p>
        </div>

        <div className="caption" data-chapter="apart">
          <h2>Here's what it went through.</h2>
          <p>
            {TRACE.length} steps across two backends: middleware, guards, pipes, handlers and services. Each
            one has the name from your code and the time it took.
          </p>
        </div>

        <div className="caption walk" data-chapter="inside">
          <h2 className="now">{now.name}</h2>
          <p>{LAYERS[now.layer](now)}</p>
          <ol className="ladder" aria-label="The steps of the request">
            {TRACE.map(({ name, depth, start, duration }, index) => (
              <li key={`${name} ${start}`}>
                <button
                  type="button"
                  className={index === LAST ? 'failed' : index < step ? 'done' : undefined}
                  aria-current={index === step ? 'step' : undefined}
                  onClick={() => stage.current?.goToStep(index)}
                  style={
                    {
                      '--depth': depth,
                      '--from': `${(start / TRACE_LENGTH) * 100}%`,
                      '--long': `${(duration / TRACE_LENGTH) * 100}%`,
                    } as CSSProperties
                  }
                >
                  <span className="name">{name}</span>
                  <span className="track">
                    <i />
                  </span>
                  <span className="time">{formatMs(duration)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="caption broke" data-chapter="broke">
          <h2>Here's where it broke.</h2>
          <p className="error">TypeError: Cannot read properties of undefined (reading 'discountRate')</p>
          <figure className="code">
            <figcaption>src/pricing/pricing.service.ts</figcaption>
            <pre>
              <code>
                {CODE.map(({ line, text }) => (
                  <span key={line} data-line={line} className={line === 48 ? 'hit' : undefined}>
                    {text}
                  </span>
                ))}
              </code>
            </pre>
          </figure>
          <p className="log">The last thing it logged: “No active campaign for coupon SONGKRAN15”</p>
        </div>

        <div className="caption" data-chapter="deploy">
          <h2>And here's when it started.</h2>
          <p>
            orders-api v2.14.0 went live at 08:52 with coupon pricing. Since then, 13 of 82 orders have
            failed. Before that, it was 9 of 1,108.
          </p>
        </div>

        <p className="pin" data-pin="request" aria-hidden>
          POST /orders <b>500</b> 27 ms
        </p>
        <p className="pin" data-pin="gate" aria-hidden>
          orders-api v2.14.0, 08:52
        </p>

        <div className="player">
          <button type="button" className="play" onClick={() => stage.current?.toggle()}>
            <svg viewBox="0 0 12 12" aria-hidden>
              <path fill="currentColor" d={playing ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M2 1l9 5-9 5z'} />
            </svg>
            {playing ? 'Pause' : 'Play'}
          </button>
          <ol className="chapters">
            {CHAPTERS.map(({ id, name, from }, index) => (
              <li key={id} style={{ '--long': (CHAPTERS[index + 1]?.from ?? 1) - from } as CSSProperties}>
                <button
                  type="button"
                  aria-current={index === chapter ? 'step' : undefined}
                  onClick={() => stage.current?.goToChapter(index)}
                >
                  <i />
                  <span>{name}</span>
                </button>
              </li>
            ))}
          </ol>
          <button
            type="button"
            className="sound"
            onClick={() => setSound(stage.current?.toggleSound() ?? false)}
          >
            {sound ? 'Sound on' : 'Sound off'}
          </button>
        </div>
      </div>
    </section>
  )
}
