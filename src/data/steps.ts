/** What a step of a request is to a backend. The names are the same as in the product. */
export type Layer = 'request' | 'middleware' | 'guard' | 'pipe' | 'handler' | 'provider' | 'external' | 'db'

/** One step of a request. Times are in milliseconds, and `start` counts from the start of the request. */
export type Step = {
  name: string
  service: string
  layer: Layer
  /** How many steps it is inside of. */
  depth: number
  start: number
  duration: number
}

/** The time that each step did not spend in the steps it called. */
export const ownTimes = (steps: Step[]) =>
  steps.map(({ depth, duration }, index) => {
    let own = duration
    for (const step of steps.slice(index + 1)) {
      if (step.depth <= depth) break
      if (step.depth === depth + 1) own -= step.duration
    }
    return Math.max(0, own)
  })

/** The space can't break, so a number never stands alone at the end of a line. */
export const formatMs = (value: number) =>
  `${value >= 10 ? Math.round(value).toLocaleString('en-US') : Number(value.toFixed(1))}\u00a0ms`
