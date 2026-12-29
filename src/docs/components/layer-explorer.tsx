import { useState } from 'react'

const TOTAL = 100

/** An example request, with times in milliseconds. */
const STEPS = [
  {
    name: 'POST /orders',
    layer: 'Request',
    group: 'Framework',
    start: 0,
    end: 100,
    self: 5,
    depth: 0,
    note: 'The whole request. Its own time is what the framework needs between the other steps.',
  },
  {
    name: 'logger',
    layer: 'Middleware',
    group: 'Framework',
    start: 2,
    end: 5,
    self: 3,
    depth: 1,
    note: 'Runs before everything else.',
  },
  {
    name: 'checkSession',
    layer: 'Guard',
    group: 'Framework',
    start: 5,
    end: 20,
    self: 3,
    depth: 1,
    note: 'Checks who is calling. Most of its time is the query inside it.',
  },
  {
    name: 'SELECT sessions',
    layer: 'Database',
    group: 'Database',
    start: 7,
    end: 19,
    self: 12,
    depth: 2,
    note: 'A query from the guard. It counts for the database, not for the guard.',
  },
  {
    name: 'validate body',
    layer: 'Pipe',
    group: 'Framework',
    start: 20,
    end: 23,
    self: 3,
    depth: 1,
    note: 'Checks the input.',
  },
  {
    name: 'createOrder',
    layer: 'Handler',
    group: 'Your code',
    start: 23,
    end: 97,
    self: 4,
    depth: 1,
    note: 'Your route handler. It hands most of the work to a service.',
  },
  {
    name: 'orders.create',
    layer: 'Provider',
    group: 'Your code',
    start: 25,
    end: 95,
    self: 15,
    depth: 2,
    note: 'Your business code.',
  },
  {
    name: 'INSERT orders',
    layer: 'Database',
    group: 'Database',
    start: 30,
    end: 42,
    self: 12,
    depth: 3,
    note: 'One query from the service.',
  },
  {
    name: 'POST payments',
    layer: 'External',
    group: 'Other services',
    start: 46,
    end: 89,
    self: 43,
    depth: 3,
    note: 'A call to another service. This is where the time went.',
  },
]
const SLOWEST = STEPS.length - 1

/** The steps of one request, where readers pick one to see which layer it is. */
export function LayerExplorer() {
  const [picked, setPicked] = useState(SLOWEST)
  const step = STEPS[picked]
  const ofLayer = STEPS.filter(({ layer }) => layer === step.layer).reduce((sum, { self }) => sum + self, 0)
  return (
    <div className="widget layers">
      <p>An example request of {TOTAL} ms. Pick a step.</p>
      <ul>
        {STEPS.map(({ name, start, end, depth }, index) => (
          <li key={name}>
            <button type="button" aria-pressed={index === picked} onClick={() => setPicked(index)}>
              <span style={{ paddingLeft: `${depth * 0.85}rem` }}>{name}</span>
              <span className="track">
                <span
                  style={{ left: `${(start / TOTAL) * 100}%`, width: `${((end - start) / TOTAL) * 100}%` }}
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite">
        <p>
          <strong>{step.layer}</strong>, shown as {step.group} in the Normal view. Took{' '}
          {step.end - step.start} ms, of which {step.self} ms is its own.
        </p>
        <p>{step.note}</p>
        <p>
          All {step.layer.toLowerCase()} steps of this request add up to {ofLayer} ms of self time.
        </p>
      </div>
    </div>
  )
}
