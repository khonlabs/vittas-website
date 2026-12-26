import type { Layer } from './trace'

type Part = { name: string; detail: string; layer: Layer; start: number; duration: number }

const nameOf = (address: string) => {
  const path = new URL(address, location.href).pathname
  return path.slice(path.lastIndexOf('/') + 1) || path
}

/** How this page loaded, as the steps of a trace. The browser measured all of it. */
export function readPageLoad(): { total: number; parts: Part[] } | undefined {
  const [page] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  if (!page || page.loadEventEnd === 0) return
  const parts: Part[] = []
  const add = (name: string, detail: string, layer: Layer, start: number, end: number) => {
    if (end - start >= 0.1) parts.push({ name, detail, layer, start, duration: end - start })
  }
  add('Look up the address', 'DNS', 'middleware', page.domainLookupStart, page.domainLookupEnd)
  add('Connect', 'TCP and TLS', 'guard', page.connectStart, page.connectEnd)
  add('Wait for the server', 'first byte', 'external', page.requestStart, page.responseStart)
  add('Receive the page', 'HTML', 'handler', page.responseStart, page.responseEnd)

  // The slowest files say the most, and a long list would hide them
  const files = (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
    .filter((file) => file.responseEnd <= page.loadEventEnd)
    .toSorted((a, b) => b.duration - a.duration)
    .slice(0, 4)
    .toSorted((a, b) => a.startTime - b.startTime)
  for (const file of files)
    add(nameOf(file.name), file.initiatorType, 'provider', file.startTime, file.responseEnd)

  add('Build the page', 'DOM', 'handler', page.responseEnd, page.domComplete)
  return { total: page.loadEventEnd, parts }
}
