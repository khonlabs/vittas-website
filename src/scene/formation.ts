/**
 * Where every bar of the opening scene stands. The same bars take two shapes: the logo, and a wall of requests that
 * pass by. Nothing here knows about WebGL.
 */

/** Always the same numbers, so the scene looks the same on every visit. */
function randomFrom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Interval = [from: number, to: number]

/** The logo at one height, on the grid of 24 by 24 that `BrandMark` is drawn on. */
function logoAt(y: number): Interval[] {
  const left = (top: number, x: number): Interval => [x + (y - top) / 2, x + 6 + (y - top) / 2]
  const outside = 24 - (y - 2) / 2
  if (y < 2 || y > 22) return []
  if (y >= 14) return [[6 + (y - 14) / 2, outside]]
  const right: Interval = [outside - 6, outside]
  if (y <= 6) return [left(2, 0), right]
  if (y >= 8 && y <= 12) return [left(8, 3), right]
  return [right]
}

const ROW = 0.5
const LAYERS = 5
const GAP = 0.14

/** Half of the wall, in the units of the logo. */
export const WALL = { x: 46, y: 17 }

/** The failed request flies in front of the others. */
export const FAILED_Z = 2

export type Formation = {
  count: number
  /** Center and size of each bar in the logo. */
  logo: Float32Array
  logoSize: Float32Array
  /** Center and size in the wall. */
  wall: Float32Array
  wallSize: Float32Array
  /** Random, speed in the wall, shade, and 1 for a bar that belongs to the logo. */
  traits: Float32Array
  /** 1 for the request that failed. */
  failed: Float32Array
}

export function createFormation(traffic: number): Formation {
  const random = randomFrom(20)
  const between = (from: number, to: number) => from + random() * (to - from)

  const bars: { center: number[]; size: number[]; layer: number }[] = []
  for (let layer = 0; layer < LAYERS; layer++)
    for (let y = 2 + ROW / 2; y < 22; y += ROW)
      for (const [from, to] of logoAt(y)) {
        let x = from
        while (x < to - 0.05) {
          const rest = to - x
          const length = rest < 1.6 ? rest : Math.min(rest, between(0.7, layer === 0 ? 4.2 : 6))
          const depth = between(0.7, 1.5)
          bars.push({
            // The logo is centered on 0, and y points up
            center: [x + length / 2 - 12, 12 - y, -layer * 1.7 + between(-0.35, 0.35)],
            size: [Math.max(length - GAP, 0.1), ROW * 0.72, depth],
            layer,
          })
          x += length
        }
      }

  // The failed request sits on the lowest step of the left arm, where the eye lands first
  const failedAt = bars.findIndex(
    ({ center, size, layer }) =>
      layer === 0 && Math.abs(center[1]! + 3.75) < 0.3 && center[0]! < -1.5 && size[0]! > 1.4,
  )

  const count = bars.length + traffic
  const formation: Formation = {
    count,
    logo: new Float32Array(count * 3),
    logoSize: new Float32Array(count * 3),
    wall: new Float32Array(count * 3),
    wallSize: new Float32Array(count * 3),
    traits: new Float32Array(count * 4),
    failed: new Float32Array(count),
  }

  for (let i = 0; i < count; i++) {
    const bar = bars[i]
    const lanes = Math.floor((WALL.y * 2) / 0.62)
    const lane = Math.floor(random() * lanes)
    const depth = random()
    const wall = [between(-WALL.x, WALL.x), -WALL.y + (lane + 0.5) * 0.62, -2 - depth * depth * 34]
    const wallSize = [between(0.6, 1) * (random() < 0.12 ? 9 : 3.4), 0.34, between(0.3, 0.9)]
    formation.wall.set(wall, i * 3)
    formation.wallSize.set(wallSize, i * 3)
    // Bars that only pass by are in the wall from the start
    formation.logo.set(bar?.center ?? wall, i * 3)
    formation.logoSize.set(bar?.size ?? wallSize, i * 3)
    formation.traits.set([random(), 0.5 + ((lane * 37) % 11) / 8, random(), bar ? 1 : 0], i * 4)
  }
  if (failedAt >= 0) {
    formation.failed[failedAt] = 1
    formation.wall.set([0, 0, FAILED_Z], failedAt * 3)
    formation.wallSize.set([3.2, 0.34, 0.6], failedAt * 3)
  }
  return formation
}
