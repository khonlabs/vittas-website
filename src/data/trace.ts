/** One failed request of the sample shop that Vitthas comes with. Times are in milliseconds. */
export type Layer = 'request' | 'middleware' | 'guard' | 'pipe' | 'handler' | 'provider' | 'external'

export type Step = {
  name: string
  service: string
  layer: Layer
  depth: number
  start: number
  duration: number
  /** Also seen when only HTTP calls are traced. */
  http?: boolean
  failed?: boolean
}

export const TRACE_LENGTH = 27

export const TRACE: Step[] = [
  {
    name: 'POST /orders',
    service: 'gateway',
    layer: 'request',
    depth: 0,
    start: 0,
    duration: 27,
    http: true,
  },
  { name: 'helmet', service: 'gateway', layer: 'middleware', depth: 1, start: 0.7, duration: 0.4 },
  { name: 'rateLimit', service: 'gateway', layer: 'middleware', depth: 1, start: 1.2, duration: 0.9 },
  { name: 'requireSession', service: 'gateway', layer: 'guard', depth: 1, start: 2, duration: 2.7 },
  { name: 'proxyHandler', service: 'gateway', layer: 'handler', depth: 1, start: 4.9, duration: 21 },
  {
    name: 'HTTP orders-api',
    service: 'gateway',
    layer: 'external',
    depth: 2,
    start: 5.3,
    duration: 21,
    http: true,
  },
  {
    name: 'POST /orders',
    service: 'orders-api',
    layer: 'request',
    depth: 3,
    start: 7.5,
    duration: 17,
    http: true,
  },
  {
    name: 'LoggerMiddleware',
    service: 'orders-api',
    layer: 'middleware',
    depth: 4,
    start: 7.9,
    duration: 0.2,
  },
  { name: 'JwtAuthGuard', service: 'orders-api', layer: 'guard', depth: 4, start: 8.1, duration: 4.9 },
  { name: 'RolesGuard', service: 'orders-api', layer: 'guard', depth: 4, start: 13, duration: 0.6 },
  {
    name: 'TimingInterceptor',
    service: 'orders-api',
    layer: 'middleware',
    depth: 4,
    start: 13.6,
    duration: 0.3,
  },
  { name: 'ValidationPipe', service: 'orders-api', layer: 'pipe', depth: 4, start: 13.9, duration: 0.9 },
  {
    name: 'OrdersController.create',
    service: 'orders-api',
    layer: 'handler',
    depth: 4,
    start: 14.8,
    duration: 9.5,
  },
  {
    name: 'OrdersService.create',
    service: 'orders-api',
    layer: 'provider',
    depth: 5,
    start: 15.5,
    duration: 8.3,
  },
  {
    name: 'PricingService.quote',
    service: 'orders-api',
    layer: 'provider',
    depth: 6,
    start: 19.2,
    duration: 2.2,
  },
  {
    name: 'PricingService.applyCoupon',
    service: 'orders-api',
    layer: 'provider',
    depth: 7,
    start: 20,
    duration: 0.5,
    failed: true,
  },
]

export const FAILURE = {
  type: 'TypeError',
  message: "Cannot read properties of undefined (reading 'discountRate')",
  stack: [
    { step: 'PricingService.applyCoupon', at: 'src/pricing/pricing.service.ts:48' },
    { step: 'PricingService.quote', at: 'src/pricing/pricing.service.ts:27' },
    { step: 'OrdersService.create', at: 'src/orders/orders.service.ts:63' },
    { step: 'OrdersController.create', at: 'src/orders/orders.controller.ts:31' },
  ],
  logs: [
    { level: 'Warning', message: 'No active campaign for coupon SONGKRAN15' },
    { level: 'Error', message: "Cannot read properties of undefined (reading 'discountRate')" },
  ],
}

/** The last calls before the error, as they look in the shop's own files. The third line of each is the one in the stack. */
export const CALLS = [
  {
    step: 'OrdersService.create',
    file: 'orders.service.ts',
    firstLine: 61,
    code: [
      'create(input: CreateOrder) {',
      '  const order = mergeItems(input)',
      '  const price = this.pricing.quote(order)',
      '  return this.orders.save(order, price)',
      '}',
    ],
  },
  {
    step: 'PricingService.quote',
    file: 'pricing.service.ts',
    firstLine: 25,
    code: [
      'quote({ items, coupon }: Order) {',
      '  const total = sumPrices(items)',
      '  return this.applyCoupon(total, coupon)',
      '}',
    ],
  },
  {
    step: 'PricingService.applyCoupon',
    file: 'pricing.service.ts',
    firstLine: 46,
    code: [
      'applyCoupon(total: number, code: string) {',
      '  const campaign = this.campaigns.get(code)!',
      '  return total * (1 - campaign.discountRate)',
      '}',
    ],
  },
]

const childrenOf = (index: number) => {
  const children: Step[] = []
  for (const step of TRACE.slice(index + 1)) {
    if (step.depth <= TRACE[index].depth) break
    if (step.depth === TRACE[index].depth + 1) children.push(step)
  }
  return children
}

export const hasChildren = (index: number) => childrenOf(index).length > 0

/** The time of a step that is not inside the steps it called. */
export const ownTime = (index: number) =>
  Math.max(
    0,
    childrenOf(index).reduce((rest, child) => rest - child.duration, TRACE[index].duration),
  )

export const formatMs = (value: number) => `${value >= 10 ? Math.round(value) : Number(value.toFixed(1))} ms`
