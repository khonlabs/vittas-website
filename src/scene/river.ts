/** Requests that run by, until someone picks one. */
import { REQUESTS, type SampleRequest } from '~/data/requests'
import { formatMs } from '~/data/steps'
import { clamp, hash } from './math'

const LANE = 34
const BAR = 25
const GAP = 24
const FONT = '500 12px "JetBrains Mono Variable", ui-monospace, monospace'
/** From here on, in milliseconds, a person would call a request slow. */
const SLOW = 400

type Bar = { request: SampleRequest; x: number; width: number }
type Lane = { speed: number; bars: Bar[] }

/** What was picked, and where its bar was in the river. */
export type Pick = { request: SampleRequest; left: number; top: number; width: number; height: number }

const hasFailed = ({ status }: SampleRequest) => status >= 500
const KINDS = {
  failed: hasFailed,
  slow: (request: SampleRequest) => !hasFailed(request) && request.duration >= SLOW,
  any: (request: SampleRequest) => !hasFailed(request) && request.duration < SLOW,
}
export type Kind = keyof typeof KINDS

const labelOf = ({ method, path, status, duration }: SampleRequest) =>
  `${method} ${path} ${status}  ${formatMs(duration)}`

export type River = ReturnType<typeof startRiver>

export function startRiver(canvas: HTMLCanvasElement, calm: boolean, onPick: (pick: Pick) => void) {
  const context = canvas.getContext('2d')!
  const life = new AbortController()
  const { signal } = life
  let width = 0
  let lanes: Lane[] = []
  let next = 0
  let flow = 1
  let hovered: Bar | undefined
  let opened: Bar | undefined
  let point: { x: number; y: number } | undefined

  const widths = new Map<SampleRequest, number>()
  const widthOf = (request: SampleRequest) => {
    let known = widths.get(request)
    if (!known) {
      context.font = FONT
      known = Math.max(
        context.measureText(labelOf(request)).width + 22,
        20 + Math.sqrt(request.duration) * 11,
      )
      widths.set(request, known)
    }
    return known
  }
  const createBar = (x: number): Bar => {
    const request = REQUESTS[next++ % REQUESTS.length]
    return { request, x, width: widthOf(request) }
  }
  /** Where the next bar of a lane starts. */
  const after = (bar: Bar) => bar.x + bar.width + GAP + hash(next, 7) ** 2 * 210

  const fill = () => {
    width = canvas.clientWidth
    const height = canvas.clientHeight
    const density = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = width * density
    canvas.height = height * density
    context.setTransform(density, 0, 0, density, 0, 0)
    const count = Math.ceil(height / LANE)
    lanes.length = Math.min(lanes.length, count)
    while (lanes.length < count) {
      const lane: Lane = { speed: 46 + hash(lanes.length, 5) * 92, bars: [] }
      lanes.push(lane)
      let x = -hash(lanes.length, 6) * 200
      while (x < width) {
        const bar = createBar(x)
        lane.bars.push(bar)
        x = after(bar)
      }
    }
  }

  const move = (passed: number) => {
    for (const { speed, bars } of lanes) {
      for (const bar of bars) bar.x -= speed * passed * flow
      while (bars.length > 0 && bars[0].x + bars[0].width < -20) bars.shift()
      const last = bars.at(-1)
      const edge = last ? after(last) : width
      if (edge < width + 60) bars.push(createBar(Math.max(edge, width + 4)))
    }
  }

  const topOf = (lane: number) => lane * LANE + (LANE - BAR) / 2
  const paint = () => {
    context.clearRect(0, 0, width, canvas.clientHeight)
    context.font = FONT
    context.textBaseline = 'middle'
    context.globalAlpha = opened ? 0.16 : 1
    lanes.forEach(({ bars }, lane) => {
      const y = topOf(lane)
      for (const bar of bars) {
        if (bar.x > width || bar === opened) continue
        const { request, x } = bar
        const pointed = bar === hovered
        const grow = pointed ? 4 : 0
        // The longer it took, the darker it is
        const shade = Math.round(236 - clamp(Math.log10(request.duration) / 2.6, 0.12, 1) * 222)
        context.fillStyle = hasFailed(request)
          ? '#ff2d14'
          : pointed
            ? '#000'
            : `rgb(${shade} ${shade} ${shade})`
        context.fillRect(x - grow, y - grow, bar.width + grow * 2, BAR + grow * 2)
        context.fillStyle = hasFailed(request) ? '#000' : pointed || shade < 118 ? '#fff' : '#111'
        context.fillText(labelOf(request), x + 11, y + BAR / 2 + 1)
      }
    })
    context.globalAlpha = 1
  }

  const barAt = ({ x, y }: { x: number; y: number }) =>
    lanes[Math.floor(y / LANE)]?.bars.find((bar) => x >= bar.x - 6 && x <= bar.x + bar.width + 6)
  /** Finds what the mouse is on. */
  const hover = () => {
    hovered = !opened && point ? barAt(point) : undefined
    canvas.style.cursor = hovered ? 'pointer' : ''
  }

  const open = (bar: Bar) => {
    opened = bar
    hover()
    paint()
    const lane = lanes.findIndex(({ bars }) => bars.includes(bar))
    onPick({
      request: bar.request,
      left: clamp(bar.x, 0, width - 40),
      top: topOf(Math.max(0, lane)),
      width: bar.width,
      height: BAR,
    })
  }

  canvas.addEventListener(
    'pointermove',
    ({ pointerType, offsetX, offsetY }) => {
      if (pointerType !== 'mouse') return
      point = { x: offsetX, y: offsetY }
      if (!calm) return
      hover()
      paint()
    },
    { signal },
  )
  canvas.addEventListener(
    'pointerleave',
    () => {
      point = undefined
      if (!calm) return
      hover()
      paint()
    },
    { signal },
  )
  canvas.addEventListener(
    'click',
    ({ offsetX, offsetY }) => {
      const bar = barAt({ x: offsetX, y: offsetY })
      if (bar) open(bar)
    },
    { signal },
  )

  const resizes = new ResizeObserver(() => {
    fill()
    paint()
  })
  resizes.observe(canvas)
  // The widths of the bars were measured with another font until now
  document.fonts.load(FONT).then(
    () => {
      if (signal.aborted) return
      widths.clear()
      lanes = []
      next = 0
      fill()
      paint()
    },
    () => {},
  )

  // It only runs while it can be seen
  let running = false
  let last = 0
  const tick = (now: number) => {
    if (!running) return
    requestAnimationFrame(tick)
    const passed = Math.min(0.05, (now - last) / 1000)
    last = now
    const wanted = opened ? 0.05 : point ? 0.14 : 1
    flow += (wanted - flow) * (1 - Math.exp(-passed * 6))
    move(passed)
    hover()
    paint()
  }
  const seen = new IntersectionObserver(([{ isIntersecting }]) => {
    if (isIntersecting && !running) {
      last = performance.now()
      requestAnimationFrame(tick)
    }
    running = isIntersecting
  })
  if (!calm) seen.observe(canvas)

  let turn = 0
  return {
    /** Picks a request of this kind, one that can be seen when there is one. */
    pick(kind: Kind) {
      const fits = KINDS[kind]
      const visible = lanes
        .flatMap(({ bars }) => bars)
        .filter((bar) => fits(bar.request) && bar.x > 0 && bar.x + bar.width < width)
      const others = REQUESTS.filter(fits)
      const bar = visible[turn % visible.length] ?? {
        request: others[turn % others.length],
        x: width * 0.4,
        width: 180,
      }
      turn += 1
      open(bar)
    },
    release() {
      opened = undefined
      paint()
    },
    stop() {
      running = false
      life.abort()
      resizes.disconnect()
      seen.disconnect()
    },
  }
}
