/**
 * Everything in the film is a bar: the 500, the traffic, and the doors inside the failed request. This file says where
 * each bar stands at one moment. It knows nothing about WebGL.
 */
import { LAST, OWN_TIME, TRACE } from '~/data/trace'
import { hash, lerp, smooth, type Vector } from './math'

/** How many numbers a bar has: its middle, its size, how pale it is, how red and how white it glows, and a random one. */
export const FLOATS = 10

/** Collects the bars of one frame. */
export class Bars {
  readonly data: Float32Array
  readonly limit: number
  count = 0

  constructor(limit: number) {
    this.data = new Float32Array(limit * FLOATS)
    this.limit = limit
  }

  add(
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    pale: number,
    red: number,
    white: number,
    seed: number,
  ) {
    if (this.count === this.limit || width <= 0 || height <= 0 || depth <= 0) return
    this.data.set([x, y, z, width, height, depth, pale, red, white, seed], this.count++ * FLOATS)
  }
}

/* The numerals. Each row is a tape of bars that runs to the left and can only be seen inside the shape of the digit. */
const DIGIT = { width: 6, height: 10, stroke: 2, gap: 1.2 }
export const NUMERALS = { width: 3 * DIGIT.width + 2 * DIGIT.gap, height: DIGIT.height, z: 24 }
const ROW = 0.5
const MIDDLE = (DIGIT.height - DIGIT.stroke) / 2

/** Where a row of a digit is filled. A 2 becomes a 5 when its two short strokes slide to the other side. */
function strokes(digit: number, y: number, broken: number) {
  const { width, height, stroke } = DIGIT
  const flat = y < stroke || y > height - stroke
  if (digit > 0)
    return flat
      ? [[0, width]]
      : [
          [0, stroke],
          [width - stroke, width],
        ]
  if (flat || (y > MIDDLE && y < MIDDLE + stroke)) return [[0, width]]
  const row = (y > MIDDLE ? height - y : y) / height
  const moved = smooth(row * 0.9, row * 0.9 + 0.5, broken)
  const left = y > MIDDLE ? lerp(width - stroke, 0, moved) : lerp(0, width - stroke, moved)
  return [[left, left + stroke]]
}

const PIECE = 2.9
const edge = (index: number, tape: number) => index * PIECE + hash(index, tape) * 1.9

export type Numerals = {
  /** 0 is a 200, and 1 is a 500. */
  broken: number
  /** How far the bars have left the wall. */
  fade: number
}

export function addNumerals(bars: Bars, { broken, fade }: Numerals, slide: number, layers: number) {
  if (fade >= 1) return
  for (let digit = 0; digit < 3; digit++) {
    const left = digit * (DIGIT.width + DIGIT.gap) - NUMERALS.width / 2
    for (let row = 0; row < DIGIT.height / ROW; row++) {
      const y = (row + 0.5) * ROW
      for (let layer = 0; layer < layers; layer++) {
        const tape = digit * 97 + row * 7 + layer * 1009
        const run = slide * (0.7 + hash(tape, 3) * 0.8)
        for (const [from, to] of strokes(digit, y, broken)) {
          for (let i = Math.floor((from + run - 1.9) / PIECE) - 1; edge(i, tape) - run < to; i++) {
            const start = Math.max(from, edge(i, tape) - run)
            const end = Math.min(to, edge(i + 1, tape) - run - 0.13)
            if (end - start < 0.02) continue
            const seed = hash(i, tape + 5)
            // Bars leave the wall row by row while the camera goes through it
            const gone = smooth(seed * 0.5, seed * 0.5 + 0.5, fade)
            const size = 1 - gone
            bars.add(
              left + (start + end) / 2 - gone * 14,
              y,
              NUMERALS.z - layer * 1.05 + (hash(i, tape + 9) - 0.5) * 0.22,
              (end - start) * size,
              ROW * 0.74 * size,
              0.82,
              0.1 + seed * 0.3,
              0,
              0,
              seed,
            )
          }
        }
      }
    }
  }
}

/* The traffic: every bar is one request on its way to the left */
const LONG = 200

export const createTraffic = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const random = (salt: number) => hash(i, salt)
    // Leaves a way free in the middle for the camera
    let y: number
    let z: number
    let salt = 10
    do {
      y = 0.5 + Math.floor(random(salt) * 27) * 0.62
      z = (random(salt + 1) - 0.5) * 50
      salt += 2
    } while (Math.abs(z) < 2.3 && y > 1.2 && y < 7.4)
    return {
      x: random(1) * LONG,
      y,
      z,
      width: 1 + random(2) ** 3 * 9,
      height: 0.26 + random(3) * 0.1,
      depth: 0.3 + random(4) * 0.4,
      speed: 0.55 + random(5) * 0.75,
      pale: random(6) < 0.3 ? 0.5 + random(7) * 0.45 : 0.06 + random(7) * 0.2,
      seed: random(8),
      // The share of POST /orders that failed after the deploy
      fails: random(9) < 13 / 82,
    }
  })

const wrap = (value: number, by: number) => ((value % by) + by) % by

export type TrafficPose = {
  /** Where the traffic ends, on the left. */
  from: number
  /** How far it stands behind its place, to be away from the numerals. */
  back: number
  /** The radius of the room that it leaves for the doors. */
  hole: number
  /** How much of the view it leaves free in front of the caught request. */
  band: number
  /** How close a bar may come to the camera. */
  near: number
  stretch: number
  /** How much of the red after the deploy can be seen. */
  revealed: number
}

export function addTraffic(
  bars: Bars,
  traffic: ReturnType<typeof createTraffic>,
  { from, back, hole, band, near, stretch, revealed }: TrafficPose,
  eye: Vector,
  stream: number,
) {
  for (const own of traffic) {
    const at = wrap(own.x - stream * own.speed - from, LONG)
    const x = from + at
    let { y, z } = own
    z -= back
    if (hole > 0) {
      // Makes room for the doors. What would go into the floor goes to the side
      const away = Math.hypot(y - 3.4, z)
      const radius = Math.sqrt(away * away + hole * hole)
      const grow = radius / Math.max(away, 0.01)
      z *= grow
      y = 3.4 + (y - 3.4) * grow
      if (y < 0.4) {
        y = 0.4
        z = (z < 0 ? -1 : 1) * Math.max(Math.abs(z), Math.sqrt(Math.max(0, radius * radius - 9)))
      }
    }
    if (band > 0 && z > -1.6) {
      const above = y - 4.4
      if (Math.abs(above) < band)
        y = Math.max(0.3, 4.4 + Math.sign(above || 1) * lerp(Math.abs(above), band, 0.85))
    }
    // Shrinks where it leaves the picture and comes back on the other side, and right in front of the camera
    let size = Math.min(1, at / 10, (LONG - at) / 10)
    if (near > 0) {
      const beside = Math.max(0, Math.abs(x - eye[0]) - (own.width * stretch) / 2)
      size *= smooth(near * 0.45, near, Math.hypot(beside, y - eye[1], z - eye[2]))
    }
    const red = own.fails ? revealed * smooth(GATE.x + 1, GATE.x - 3, x) : 0
    const thin = near > 0 ? Math.min(1, size * 2) : 1
    bars.add(
      x,
      y,
      z,
      own.width * size * stretch,
      own.height * (1 + red * 0.5) * thin,
      own.depth * (1 + red * 0.4) * thin,
      own.pale,
      red,
      0,
      own.seed,
    )
  }
}

/** Dust, which stands still in the air when time does. */
export function addDust(bars: Bars, count: number, eye: Vector, time: number, drift: number) {
  const box = [36, 13, 26]
  for (let i = 0; i < count; i++) {
    const x =
      eye[0] -
      8 +
      wrap(hash(i, 71) * box[0] - time * (0.2 + hash(i, 74) * 0.4) - drift * 0.4 - eye[0], box[0])
    const y = 0.2 + wrap(hash(i, 72) * box[1] + Math.sin(time * 0.3 + i) * 0.2, box[1])
    const z = eye[2] - 13 + wrap(hash(i, 73) * box[2] + Math.cos(time * 0.21 + i) * 0.3 - eye[2], box[2])
    // Right in front of the camera a speck would look like a brick
    const away = Math.hypot(x - eye[0], y - eye[1], z - eye[2])
    const size = (0.018 + hash(i, 75) ** 3 * 0.034) * smooth(2, 8, away)
    bars.add(x, y, z, size * (drift === 0 ? 1 : 4), size, size, 1, 0, 0.35, hash(i, 76))
  }
}

/*
 * The failed request. From the side it is one bar of traffic. It is made of the steps of its trace, one behind the
 * other, and when they move apart each one is a door.
 */
export const REQUEST = { x: 16, y: 4, length: 8, spacing: 5.6 }

export const DOORS = TRACE.map(({ depth, layer }, index) => ({
  index,
  width: 10 - depth * 0.5,
  height: 7.4 - depth * 0.34,
  across: 5.3 - depth * 0.2,
  up: 5.1 - depth * 0.22,
  thick: 0.34 + 0.42 * OWN_TIME[index],
  // The step that broke is the only one without a way through
  kind: index === LAST ? ('wall' as const) : layer,
}))
export const doorAt = (index: number) => REQUEST.x + index * REQUEST.spacing
export const WALL_X = doorAt(LAST)

/** One bar of a door. x is the way of the request, y is up. */
type Part = {
  index: number
  x: number
  y: number
  z: number
  sx: number
  sy: number
  sz: number
  pale: number
  seed: number
  /** Where it goes when the door opens, up and to the side. */
  move: [number, number]
  /** How much later than the others it goes. */
  late: number
  /** How far the error pushes it out of the wall. */
  push: number
}

const PARTS = DOORS.flatMap(({ index, width, height, across, up, thick, kind }) => {
  const parts: Part[] = []
  const part = (
    [x, y, z]: Vector,
    [sx, sy, sz]: Vector,
    pale: number,
    { move = [0, 0], late = 0, push = 0 }: Partial<Pick<Part, 'move' | 'late' | 'push'>> = {},
  ) => {
    const seed = hash(index * 101 + parts.length, 8)
    parts.push({ index, x, y, z, sx, sy, sz, pale, seed, move, late, push })
  }

  if (kind === 'wall') {
    const [columns, rows] = [9, 9]
    for (let row = 0; row < rows; row++)
      for (let column = -1; column < columns; column++) {
        const w = width / columns
        const h = height / rows
        const from = Math.max(-width / 2, -width / 2 + (column + (row % 2) / 2) * w)
        const to = Math.min(width / 2, -width / 2 + (column + 1 + (row % 2) / 2) * w)
        if (to - from < 0.1) continue
        const [y, z] = [(row + 0.5) * h, (from + to) / 2]
        const hit = Math.exp(-((y - 2.9) ** 2 + z ** 2) / 1.7)
        const gap = 0.1 + hit * 0.13
        part([0, y, z], [thick + 0.4, h - gap, to - from - gap], 0.16, {
          push: hit * (0.25 + hash(row, column + 40) * 1.1),
        })
      }
    return parts
  }

  /** Two posts and a beam around an opening. */
  const frame = (x: number, deep: number, w: number, h: number, wide: number, high: number, pale: number) => {
    const post = (w - wide) / 2
    part([x, h / 2, -(wide + post) / 2], [deep, h, post], pale)
    part([x, h / 2, (wide + post) / 2], [deep, h, post], pale)
    part([x, (h + high) / 2, 0], [deep, h - high, wide], pale)
  }
  frame(0, thick, width, height, across, up, 0.2)
  if (kind === 'request') frame(-0.5, thick * 0.4, width + 1.5, height + 0.8, across + 1.3, up + 0.6, 0.5)
  if (kind === 'external')
    for (const x of [-2, -1.35, 1.35, 2])
      frame(x, 0.16, width - 0.8, height - 0.5, across + 0.4, up + 0.2, 0.55)
  if (kind === 'provider')
    for (const n of [1, 2]) {
      const x = -thick / 2 - n * 0.34
      frame(x, 0.18, width - 1 + n * 0.6, height - 0.5 + n * 0.26, across + n * 0.5, up + n * 0.3, 0.42)
    }

  const inner = Math.min(thick * 0.5, 0.3)
  if (kind === 'middleware')
    for (let i = 0; i < 9; i++) {
      const h = up / 9
      const y = (i + 0.5) * h
      part([0, y, 0], [inner, h * 0.6, across], 0.7, { move: [up - y + h * 0.4 + i * 0.02, 0] })
    }
  if (kind === 'guard')
    for (let i = 0; i < 12; i++) {
      const w = across / 12
      const z = -across / 2 + (i + 0.5) * w
      const side = Math.sign(z)
      const aside = side * (across / 2 + w) - z + side * hash(i, 4) * 0.4
      part([0, up / 2, z], [inner, up, w * 0.42], 0.75, { move: [0, aside] })
    }
  if (kind === 'pipe')
    for (let row = 0; row < 8; row++)
      for (let column = 0; column < 8; column++) {
        const [w, h] = [across / 8, up / 8]
        const [y, z] = [(row + 0.5) * h, -across / 2 + (column + 0.5) * w]
        const go = (across * 0.82) / (Math.hypot(y - up / 2, z) || 1)
        part([0, y, z], [inner, h * 0.66, w * 0.66], 0.7, { move: [(y - up / 2) * go, z * go] })
      }
  if (kind === 'handler' || kind === 'provider')
    for (const side of [-1, 1]) {
      const rows = 5
      for (let i = 0; i < rows; i++)
        part(
          [0, ((i + 0.5) * up) / rows, (side * across) / 4],
          [inner * 1.6, up / rows - 0.07, across / 2 - 0.05],
          0.3,
          { move: [0, side * across * 0.51], late: i * 0.07 },
        )
    }
  return parts
})

/** The slices of the closed bar, as long as the time that each step took by itself. */
const SLICES = (() => {
  const shares = OWN_TIME.map((own) => 0.35 + own)
  const total = shares.reduce((sum, own) => sum + own, 0)
  let at = 0
  return shares.map((own) => {
    const width = (own / total) * REQUEST.length
    at += width
    return { x: at - width / 2, width }
  })
})()

export type RequestPose = {
  /** How far it still has to go to where it is caught. */
  away: number
  girth: number
  /** How far its slices have moved apart, and how far they have become doors. */
  apart: number
  unfold: number
  red: number
  /** How far the error has pushed the bricks out, and how much they glow. */
  hit: number
  glow: number
}

export function addRequest(bars: Bars, pose: RequestPose, eyeX: number) {
  const { away, girth, apart, unfold, red, hit, glow } = pose
  if (girth <= 0) return
  for (const part of PARTS) {
    const door = DOORS[part.index]
    const slice = SLICES[part.index]
    // The far doors grow first, so the way opens in front of the camera
    const late = 0.3 * (part.index / LAST)
    const grown = smooth(late, late + 0.7, unfold)
    const across = lerp(girth / (door.width + 1.5), 1, grown)
    const up = lerp(girth / (door.height + 0.8), 1, grown)
    const thick = lerp(slice.width * 0.94, door.thick, grown)
    const along = lerp(slice.width / (door.thick + (door.kind === 'external' ? 4 : 0.9)), 1, grown)
    const closed = slice.x + apart * (slice.x - REQUEST.length / 2) * 1.05
    const x = REQUEST.x + lerp(closed, part.index * REQUEST.spacing, unfold)
    const moves = part.move[0] !== 0 || part.move[1] !== 0
    const wait = part.late * 6
    const open = moves ? smooth(9.4 + wait, 3.6 + wait, doorAt(part.index) - eyeX) * grown : 0
    bars.add(
      away + x + part.x * along - part.push * hit,
      lerp(REQUEST.y - girth / 2, 0, grown) + (part.y + part.move[0] * open) * up,
      (part.z + part.move[1] * open) * across,
      part.x === 0 && grown < 1 ? thick * Math.min(1, part.sx / door.thick + (1 - grown)) : part.sx * along,
      part.sy * up,
      part.sz * across,
      part.pale,
      Math.max(red, door.kind === 'wall' ? glow * (0.35 + part.push * 0.9) : 0),
      0,
      part.seed,
    )
  }
}

/** The deploy: a gate of light that every request goes through. */
export const GATE = { x: 20, width: 52, height: 18.5 }

export function addGate(bars: Bars, shown: number) {
  if (shown <= 0) return
  const { x, width, height } = GATE
  const up = height * smooth(0, 0.7, shown)
  const thin = 0.22
  const glow = 5 * shown
  bars.add(x, up / 2, -width / 2, thin, up, thin, 1, 0, glow, 0)
  bars.add(x, up / 2, width / 2, thin, up, thin, 1, 0, glow, 0)
  bars.add(x, height, 0, thin, thin, width * smooth(0.5, 1, shown), 1, 0, glow, 0)
  bars.add(x, 0.05, 0, thin, 0.06, width * smooth(0.2, 0.9, shown), 1, 0, glow, 0)
}
