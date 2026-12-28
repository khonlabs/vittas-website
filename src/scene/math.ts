/** A point or a direction: x to the right, y up, z towards the reader. */
export type Vector = [x: number, y: number, z: number]
/** 16 numbers, column by column, as WebGL wants them. */
export type Matrix = number[]

export const clamp = (value: number, from = 0, to = 1) => Math.min(to, Math.max(from, value))
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t
/** Where a value is between two others, from 0 to 1. */
export const range = (from: number, to: number, value: number) => clamp((value - from) / (to - from))
export const smooth = (from: number, to: number, value: number) => {
  const t = range(from, to, value)
  return t * t * (3 - 2 * t)
}

/** Always the same number for the same input, so the scene looks the same on every visit. */
export function hash(a: number, b = 0) {
  let t = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x7f4a7c15, 0xc2b2ae35)
  t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d)
  t = Math.imul(t ^ (t >>> 12), 0x297a2d39)
  return ((t ^ (t >>> 15)) >>> 0) / 4294967296
}

/**
 * A curve through points of [time, value]. It never goes past a value that it was given, so the camera can't swing
 * through a wall, and it has no corners.
 */
export function curve(points: [at: number, value: number][]) {
  const last = points.length - 1
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]))
  const tangents = points.map((_, i) => {
    if (i === 0 || i === last) return 0
    const [a, b] = [slopes[i - 1], slopes[i]]
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  })
  return (x: number) => {
    if (x <= points[0][0]) return points[0][1]
    if (x >= points[last][0]) return points[last][1]
    let i = 0
    while (x > points[i + 1][0]) i++
    const width = points[i + 1][0] - points[i][0]
    const t = (x - points[i][0]) / width
    const t2 = t * t
    const t3 = t2 * t
    return (
      (2 * t3 - 3 * t2 + 1) * points[i][1] +
      (t3 - 2 * t2 + t) * width * tangents[i] +
      (3 * t2 - 2 * t3) * points[i + 1][1] +
      (t3 - t2) * width * tangents[i + 1]
    )
  }
}

/** Three curves at once, from points of [time, [x, y, z]]. */
export function path(points: [at: number, value: Vector][]) {
  const [x, y, z] = [0, 1, 2].map((axis) => curve(points.map(([at, value]) => [at, value[axis]])))
  return (at: number): Vector => [x(at), y(at), z(at)]
}

export function perspective(
  fov: number,
  aspect: number,
  near: number,
  far: number,
  shift: [number, number],
): Matrix {
  const f = 1 / Math.tan((fov * Math.PI) / 360)
  const depth = 1 / (near - far)
  const zoom = [f / aspect, 0, 0, 0, 0, f, 0, 0]
  return [...zoom, -shift[0], -shift[1], (far + near) * depth, -1, 0, 0, 2 * far * near * depth, 0]
}

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const unit = (a: Vector): Vector => {
  const length = Math.hypot(...a) || 1
  return [a[0] / length, a[1] / length, a[2] / length]
}
const turn = (a: Vector, b: Vector, c: number, s: number): Vector => [
  a[0] * c + b[0] * s,
  a[1] * c + b[1] * s,
  a[2] * c + b[2] * s,
]

export function lookAt(eye: Vector, target: Vector, roll: number): Matrix {
  const z = unit([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]])
  const side = unit(cross([0, 1, 0], z))
  const above = cross(z, side)
  const [c, s] = [Math.cos(roll), Math.sin(roll)]
  const x = turn(side, above, c, s)
  const y = turn(above, side, c, -s)
  const move = [-dot(x, eye), -dot(y, eye), -dot(z, eye), 1]
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, ...move]
}

export function multiply(a: Matrix, b: Matrix): Matrix {
  const out: Matrix = Array.from({ length: 16 })
  for (let column = 0; column < 4; column++)
    for (let row = 0; row < 4; row++) {
      let sum = 0
      for (let i = 0; i < 4; i++) sum += a[i * 4 + row] * b[column * 4 + i]
      out[column * 4 + row] = sum
    }
  return out
}

export function invert(matrix: Matrix): Matrix {
  const [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, q] = matrix
  const A = a * f - b * e
  const B = a * g - c * e
  const C = a * h - d * e
  const D = b * g - c * f
  const E = b * h - d * f
  const F = c * h - d * g
  const G = i * o - j * n
  const H = i * p - k * n
  const I = i * q - l * n
  const J = j * p - k * o
  const K = j * q - l * o
  const L = k * q - l * p
  const determinant = A * L - B * K + C * J + D * I - E * H + F * G
  return [
    f * L - g * K + h * J,
    c * K - b * L - d * J,
    o * F - p * E + q * D,
    k * E - j * F - l * D,
    g * I - e * L - h * H,
    a * L - c * I + d * H,
    p * C - n * F - q * B,
    i * F - k * C + l * B,
    e * K - f * I + h * G,
    b * I - a * K - d * G,
    n * E - o * C + q * A,
    j * C - i * E - l * A,
    f * H - e * J - g * G,
    a * J - b * H + c * G,
    o * B - n * D - p * A,
    i * D - j * B + k * A,
  ].map((value) => value / determinant)
}

/** Where a point of the world is on the screen, from 0 to 1. `w` is how far in front of the camera it is. */
export function project(m: Matrix, [x, y, z]: Vector) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15]
  const by = Math.max(Math.abs(w), 0.001) * (w < 0 ? -1 : 1)
  return {
    x: ((m[0] * x + m[4] * y + m[8] * z + m[12]) / by) * 0.5 + 0.5,
    y: 0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / by) * 0.5,
    w,
  }
}
