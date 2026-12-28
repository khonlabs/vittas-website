import sample from './requests.json'
import type { Layer, Step } from './steps'

/** A step as the file has it, which would be three times as long with a name for each value. */
type Row = [
  name: string,
  service: string,
  layer: Layer,
  depth: number,
  start: number,
  duration: number,
  error?: string,
  line?: string,
]

export type SampleRequest = {
  method: string
  path: string
  status: number
  /** In milliseconds. */
  duration: number
  steps: Step[]
  /** The step that broke, what it said, and the line of code. */
  failure?: { step: number; error: string; line: string }
}

/**
 * Requests of all three sample systems of the product, made by its `packages/simulator` with the seed 77: requests that
 * worked, and one of each kind of failure.
 */
export const REQUESTS: SampleRequest[] = sample.map(({ method, path, status, ms, steps }) => {
  const rows = steps as Row[]
  const step = rows.findIndex((row) => row[6])
  const [, , , , , , error, line] = rows[step] ?? []
  return {
    method,
    path,
    status,
    duration: ms,
    steps: rows.map(([name, service, layer, depth, start, duration]) => ({
      name,
      service,
      layer,
      depth,
      start,
      duration,
    })),
    failure: error && line ? { step, error, line } : undefined,
  }
})
