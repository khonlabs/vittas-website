import { useState } from 'react'

const BEFORE = { ms: 120, requests: 480 }
const WARMED_UP = { ms: 198, requests: 492 }
const WIDEST = 240

/** Example numbers of a route that got slower with a deploy. */
const STEPS = [
  {
    title: 'Split by version',
    text: 'Requests are sorted by the version they really ran on, so two versions that run side by side during a deploy do not get mixed up.',
    after: { ms: 210, requests: 510 },
    result: 'Before v2.13, after v2.14',
  },
  {
    title: 'Leave out the warm-up',
    text: 'A new process is slow at first. The first 2 minutes after the deploy are not compared.',
    after: WARMED_UP,
    result: 'First 2 minutes left out',
  },
  {
    title: 'Is it more than chance?',
    text: 'With this many requests, the difference is certain enough: at least 99.9% sure that the route is slower.',
    after: WARMED_UP,
    result: 'Sure enough',
  },
  {
    title: 'Does it matter?',
    text: 'The route has to be more than 20% slower, and the slowest 5% at least 10 ms slower. Here it is 65% slower.',
    after: WARMED_UP,
    result: 'Big enough',
  },
  {
    title: 'Did it start with the deploy?',
    text: 'If the route was already slow before, or only got slow much later, the deploy is not to blame. Here the change came right at the deploy.',
    after: WARMED_UP,
    result: 'Issue: Slower, started by v2.14',
  },
]

/** Goes through the comparison of a route before and after a deploy, one step at a time. */
export function HowItDecides() {
  const [index, setIndex] = useState(0)
  const step = STEPS[index]
  return (
    <div className="widget decides">
      <div aria-live="polite">
        <p>
          <strong>
            {index + 1} of {STEPS.length}. {step.title}
          </strong>
        </p>
        <p>{step.text}</p>
      </div>
      <Bar label="Before" {...BEFORE} />
      <Bar label="After" {...step.after} />
      <p>{step.result}</p>
      <div className="decides-steps">
        <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Back
        </button>
        <button type="button" disabled={index === STEPS.length - 1} onClick={() => setIndex(index + 1)}>
          Next
        </button>
        <span>Example numbers</span>
      </div>
    </div>
  )
}

function Bar({ label, ms, requests }: { label: string; ms: number; requests: number }) {
  return (
    <div className="decides-bar">
      <span>{label}</span>
      <span className="track">
        <span style={{ width: `${(ms / WIDEST) * 100}%` }} />
      </span>
      <span>
        {ms} ms, {requests} requests
      </span>
    </div>
  )
}
