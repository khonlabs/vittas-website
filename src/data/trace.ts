import { type Layer, ownTimes, type Step } from './steps'

/**
 * The one failed request that the film follows. It comes from the sample shop of the product, `packages/simulator`, and so
 * do the error, the log, the deploy and its numbers in `src/sections/film.tsx`.
 */
export const TRACE_LENGTH = 27

const step = (
  name: string,
  service: string,
  layer: Layer,
  depth: number,
  start: number,
  duration: number,
): Step => ({ name, service, layer, depth, start, duration })

export const TRACE = [
  step('POST /orders', 'gateway', 'request', 0, 0, 27),
  step('helmet', 'gateway', 'middleware', 1, 0.7, 0.4),
  step('rateLimit', 'gateway', 'middleware', 1, 1.2, 0.9),
  step('requireSession', 'gateway', 'guard', 1, 2, 2.7),
  step('proxyHandler', 'gateway', 'handler', 1, 4.9, 21),
  step('HTTP orders-api', 'gateway', 'external', 2, 5.3, 21),
  step('POST /orders', 'orders-api', 'request', 3, 7.5, 17),
  step('LoggerMiddleware', 'orders-api', 'middleware', 4, 7.9, 0.2),
  step('JwtAuthGuard', 'orders-api', 'guard', 4, 8.1, 4.9),
  step('RolesGuard', 'orders-api', 'guard', 4, 13, 0.6),
  step('TimingInterceptor', 'orders-api', 'middleware', 4, 13.6, 0.3),
  step('ValidationPipe', 'orders-api', 'pipe', 4, 13.9, 0.9),
  step('OrdersController.create', 'orders-api', 'handler', 4, 14.8, 9.5),
  step('OrdersService.create', 'orders-api', 'provider', 5, 15.5, 8.3),
  step('PricingService.quote', 'orders-api', 'provider', 6, 19.2, 2.2),
  step('PricingService.applyCoupon', 'orders-api', 'provider', 7, 20, 0.5),
]

/** The step that failed is the last one. */
export const LAST = TRACE.length - 1
export const OWN_TIME = ownTimes(TRACE)
