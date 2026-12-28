/** What the film looks like at each point of the scroll, from 0 to 1. */
import { LAST } from '~/data/trace'
import { clamp, curve, lerp, path, range, smooth, type Vector } from './math'
import {
  doorAt,
  GATE,
  NUMERALS,
  type Numerals,
  REQUEST,
  type RequestPose,
  type TrafficPose,
  WALL_X,
} from './world'

export type ChapterId = 'front' | 'traffic' | 'caught' | 'apart' | 'inside' | 'broke' | 'deploy'
type Chapter = {
  id: ChapterId
  name: string
  from: number
  /** Where its text can be read. */
  text: [from: number, to: number]
  /** The point that shows it best. */
  rest: number
}

export const CHAPTERS: Chapter[] = [
  { id: 'front', name: 'The 500', from: 0, text: [-1, 0.07], rest: 0 },
  { id: 'traffic', name: 'Traffic', from: 0.1, text: [0.15, 0.262], rest: 0.215 },
  { id: 'caught', name: 'The failed request', from: 0.275, text: [0.305, 0.4], rest: 0.375 },
  { id: 'apart', name: 'Its steps', from: 0.405, text: [0.415, 0.5], rest: 0.452 },
  { id: 'inside', name: 'Inside', from: 0.51, text: [0.53, 0.76], rest: 0.545 },
  { id: 'broke', name: 'The error', from: 0.765, text: [0.785, 0.85], rest: 0.815 },
  { id: 'deploy', name: 'The deploy', from: 0.86, text: [0.905, 0.972], rest: 0.94 },
]

/** Where the last chapter ends and the film turns into the white of the page. */
export const CURTAIN = 0.965

export const chapterAt = (p: number) => CHAPTERS.findLastIndex(({ from }) => p >= from)

const RIDE = { from: 0.535, to: 0.765, end: WALL_X - 8.6 }
const RED: Vector = [1, 0.055, 0.02]
const WHITE: Vector = [1, 0.975, 0.94]

const camera = {
  eye: path([
    [0, [0, 4.6, 0]], // Its distance depends on the shape of the screen
    [0.03, [0, 4.6, 0]],
    [0.105, [0, 4.9, NUMERALS.z + 1]],
    [0.145, [0, 4.6, 9]],
    [0.185, [0.5, 4.2, 0.6]],
    [0.27, [5, 4.1, 0]],
    [0.32, [9, 4.5, 9]],
    [0.375, [20, 5, 15]],
    [0.445, [21, 5.4, 22.5]],
    [0.5, [4, 4.6, 13]],
    [0.535, [6, 2.7, 0]],
    [0.765, [RIDE.end, 2.7, 0]],
    [0.85, [RIDE.end + 0.6, 2.7, 0]],
    [0.868, [RIDE.end - 0.2, 13, 1.5]],
    [0.89, [62, 23, 14]],
    [0.925, [-6, 26, 47]],
    [1, [-9, 27, 49]],
  ]),
  target: path([
    [0, [0, 4.6, 0]],
    [0.105, [0, 4.7, 0]],
    [0.15, [12, 4.5, -7]],
    [0.185, [34, 4.4, 0]],
    [0.27, [34, 4.2, 0]],
    [0.32, [21, 4.1, 0]],
    [0.375, [20, 4, 0]],
    [0.445, [20, 4, 0]],
    [0.5, [26, 3.3, 0]],
    [0.535, [46, 2.9, 0]],
    [0.765, [WALL_X, 2.9, 0]],
    [0.85, [WALL_X, 2.9, 0]],
    [0.868, [WALL_X - 4, 1, 0]],
    [0.89, [52, 1, 0]],
    [0.925, [13, 3, 0]],
    [1, [13, 3, 0]],
  ]),
  fov: curve([
    [0, 34],
    [0.05, 34],
    [0.12, 46],
    [0.2, 58],
    [0.27, 52],
    [0.375, 40],
    [0.445, 40],
    [0.54, 58],
    [0.765, 56],
    [0.84, 50],
    [0.925, 42],
    [1, 42],
  ]),
}

const lamp = path([
  [0, [0, 5.4, -8]],
  [0.1, [0, 5.4, -14]],
  [0.15, [26, 6, -34]],
  [0.195, [92, 6, 0]],
  [0.27, [92, 6, 0]],
  [0.33, [44, 6, -20]],
  [0.375, [24, 6.5, -17]],
  [0.445, [22, 6, -20]],
  [0.5, [44, 4, -7]],
  [0.535, [21, 3.1, 0]],
  [0.755, [WALL_X + 5, 3.1, 0]],
  [0.86, [WALL_X + 5, 3.1, 0]],
  [0.89, [50, 11, -6]],
  [0.925, [GATE.x, 8, 0]],
  [1, [GATE.x, 8, 0]],
])

/** How fast the traffic runs. Time stands still while the camera is inside the request, and runs back to the deploy. */
const speed = curve([
  [0, 5],
  [0.08, 9],
  [0.17, 24],
  [0.23, 30],
  [0.262, 14],
  [0.285, 0.12],
  [0.86, 0.12],
  [0.875, -10],
  [0.895, -90],
  [0.92, -40],
  [0.935, 6],
  [1, 7],
])
/** How bright the lamp is. */
const power = curve([
  [0, 21],
  [0.07, 19],
  [0.1, 13],
  [0.16, 16],
  [0.2, 25],
  [0.27, 21],
  [0.34, 13],
  [0.445, 13],
  [0.5, 15],
  [0.535, 10],
  [0.56, 8],
  [0.75, 8],
  [0.79, 15],
  [0.856, 16],
  [0.872, 7],
  [0.9, 12],
  [0.93, 13],
  [0.97, 16],
  [1, 190],
])
/** How far its light goes. */
const reach = curve([
  [0, 9],
  [0.1, 9],
  [0.2, 26],
  [0.27, 26],
  [0.375, 11],
  [0.445, 13],
  [0.54, 6.5],
  [0.765, 6.5],
  [0.86, 7],
  [0.93, 17],
  [1, 24],
])
/** How much of the light hangs in the air. */
const dust = curve([
  [0, 0.42],
  [0.07, 0.4],
  [0.1, 0.28],
  [0.2, 0.12],
  [0.27, 0.1],
  [0.375, 0.085],
  [0.445, 0.07],
  [0.54, 0.075],
  [0.765, 0.075],
  [0.8, 0.12],
  [0.856, 0.12],
  [0.872, 0.05],
  [0.93, 0.05],
  [1, 0.4],
])
/** How close a bar may come to the camera. */
const near = curve([
  [0, 0],
  [0.1, 0],
  [0.13, 6],
  [0.17, 6],
  [0.2, 2.2],
  [0.27, 2.2],
  [0.3, 5],
  [0.52, 5],
  [0.54, 0],
  [0.856, 0],
  [0.87, 9],
  [1, 9],
])
/** Where the traffic ends on the left. */
const trafficFrom = curve([
  [0, -100],
  [0.1, -100],
  [0.19, -22],
  [0.53, -12],
  [0.765, 60],
  [0.86, 60],
  [0.89, -20],
  [0.92, -96],
  [1, -96],
])
/** How far the failed request still has to go to where it is caught. */
const away = curve([
  [0.2, 190],
  [0.235, 84],
  [0.262, 16],
  [0.285, 0],
  [1, 0],
])

/** How much of the film goes by in a second when it plays by itself. It is slower where there is more to read. */
export const pace = curve([
  [0, 0.02],
  [0.1, 0.03],
  [0.15, 0.022],
  [0.25, 0.022],
  [0.3, 0.015],
  [0.4, 0.015],
  [0.44, 0.013],
  [0.5, 0.018],
  [0.53, 0.0135],
  [0.75, 0.0135],
  [0.79, 0.008],
  [0.84, 0.008],
  [0.87, 0.022],
  [0.9, 0.015],
  [0.96, 0.011],
  [1, 0.05],
])

/** How far away the camera has to be to see something this wide. */
const distanceFor = (width: number, fov: number, aspect: number) =>
  width / (2 * Math.tan((fov * Math.PI) / 360) * aspect)

/** Narrow screens see less to the sides, so they get a wider lens. */
const lens = (fov: number, aspect: number) => {
  const more = clamp((1.45 / aspect) ** 0.62, 1, 1.75)
  return (Math.atan(Math.tan((fov * Math.PI) / 360) * more) * 360) / Math.PI
}

/** What the scene has to know about the screen. */
export type View = {
  aspect: number
  /** Where the mouse is, from -1 to 1. */
  pointer: { x: number; y: number }
  /** In seconds. */
  time: number
  /** Where the page wants the numerals: their middle and width, as parts of the screen. */
  frame: { x: number; y: number; width: number }
}

export type Pose = {
  eye: Vector
  target: Vector
  fov: number
  roll: number
  /** Moves the picture on the screen, to leave room for the text. */
  shift: [number, number]
  lamp: Vector
  lampSize: number
  light: Vector
  reach: number
  dust: number
  speed: number
  /** Time stands still, and the dust with it. */
  frozen: boolean
  numerals: Numerals
  traffic: TrafficPose
  request: RequestPose
  /** How much of the gate stands. */
  gate: number
  /** How well the names above the doors can be read. */
  words: number
  /** How much of the picture is white. */
  flood: number
}

/** `broken` says how far the 200 at the start has become a 500. */
export function pose(p: number, { aspect, pointer, time, frame }: View, broken: number): Pose {
  // 0 on a phone and 1 on a desktop
  const wide = smooth(0.75, 1.45, aspect)
  const fov = lens(camera.fov(p), aspect)
  const eye = camera.eye(p)
  const target = camera.target(p)

  // At the start the numerals fill the frame that the page has for them
  const front = 1 - smooth(0.02, 0.105, p)
  const far = NUMERALS.z + distanceFor(NUMERALS.width / frame.width, fov, aspect)
  if (p < 0.105) eye[2] = lerp(NUMERALS.z + 1, far, 1 - range(0, 0.105, p) ** 2.1)
  eye[0] += front * pointer.x * 2.2
  eye[1] += front * pointer.y * 0.8
  const calm = smooth(0.18, 0.24, p)
  target[1] += calm * pointer.y * 0.5
  target[2] += calm * pointer.x * (p > 0.3 && p < 0.52 ? 0 : 1)

  const light = lamp(p)
  light[0] += front * (pointer.x * 6 + Math.sin(time * 0.31) * 0.8)
  light[1] += front * pointer.y * 2.5 + Math.sin(time * 0.23) * 0.25
  const riding = smooth(0.53, 0.56, p) * (1 - smooth(0.74, 0.765, p))
  light[0] = lerp(light[0], eye[0] + 13.5, riding * 0.6)

  const red =
    p < 0.5 ? broken * (1 - smooth(0.095, 0.135, p)) : smooth(0.752, 0.785, p) * (1 - smooth(0.856, 0.873, p))
  // The light goes down for a moment while it turns red
  const flicker = p < 0.5 ? 1 - 0.75 * Math.sin(Math.PI * broken) ** 2 : 1
  const bright = power(p) * flicker
  const color = (axis: number) => lerp(WHITE[axis], RED[axis], red) * bright

  // On a wide screen the text is on the left, so the picture moves to the right. On a phone it moves up
  const caption = smooth(0.12, 0.2, p) * wide
  const aside = lerp(0.2, 0.27, smooth(0.28, 0.34, p)) * caption * (1 - 0.45 * smooth(0.86, 0.92, p))
  const above = 0.2 * (1 - wide) * smooth(0.12, 0.2, p)
  const left = smooth(0.03, 0.12, p)

  return {
    eye,
    target,
    fov,
    roll:
      (smooth(0.12, 0.15, p) - smooth(0.16, 0.19, p)) * -0.09 +
      (smooth(0.862, 0.885, p) - smooth(0.89, 0.92, p)) * 0.08,
    shift: [lerp(frame.x * 2 - 1, aside, left), lerp(1 - frame.y * 2, above, left)],
    lamp: light,
    lampSize: lerp(1.6, 0.5, smooth(0.45, 0.55, p)) + smooth(0.88, 0.93, p) * 1.2,
    light: [color(0), color(1), color(2)],
    reach: reach(p),
    dust: dust(p),
    speed: speed(p),
    frozen: p > 0.285 && p < 0.862,
    numerals: { broken, fade: smooth(0.088, 0.135, p) },
    traffic: {
      from: trafficFrom(p),
      back: lerp(26, 0, smooth(0.1, 0.17, p)),
      hole: 13 * smooth(0.45, 0.52, p) * (1 - smooth(0.862, 0.89, p)),
      band: 2.6 * smooth(0.285, 0.33, p) * (1 - smooth(0.49, 0.53, p)),
      near: near(p),
      stretch:
        1 +
        1.6 * smooth(0.13, 0.2, p) * (1 - smooth(0.25, 0.285, p)) +
        3 * smooth(0.875, 0.895, p) * (1 - smooth(0.9, 0.93, p)),
      revealed: smooth(0.885, 0.925, p),
    },
    request: {
      away: away(p),
      girth: p < 0.2 ? 0 : lerp(0.42, 1.05, smooth(0.25, 0.33, p)) * (1 - 0.5 * smooth(0.87, 0.9, p)),
      apart: smooth(0.385, 0.43, p) * (1 - smooth(0.866, 0.885, p)),
      unfold: smooth(0.46, 0.53, p) * (1 - smooth(0.866, 0.892, p)),
      red: 1 - smooth(0.44, 0.5, p) + smooth(0.872, 0.89, p),
      hit: smooth(0.755, 0.785, p),
      glow: smooth(0.762, 0.79, p),
    },
    gate: smooth(0.895, 0.93, p),
    words: smooth(0.5, 0.535, p) * (1 - smooth(0.842, 0.85, p)),
    flood: smooth(0.972, 0.998, p),
  }
}

/** The end of the page: a 200 with a calm white light behind it. */
export const endPose = (view: View): Pose => ({
  ...pose(0, view, 0),
  light: [WHITE[0] * 12, WHITE[1] * 12, WHITE[2] * 12],
})

/** The step that the camera looks at. The next one comes shortly before the camera goes through a door. */
export function stepAt(p: number) {
  if (p < RIDE.from) return 0
  if (p > RIDE.to + 0.005) return LAST
  return clamp(Math.floor((camera.eye(p)[0] + 7.6 - REQUEST.x) / REQUEST.spacing), 0, LAST - 1)
}

/** The point of the scroll where the camera stands in front of a step. */
export function restAt(step: number) {
  if (step === LAST) return CHAPTERS.find(({ id }) => id === 'broke')!.rest
  let [from, to] = [RIDE.from, RIDE.to]
  for (let i = 0; i < 24; i++) {
    const middle = (from + to) / 2
    if (camera.eye(middle)[0] < doorAt(step) - 7.2) from = middle
    else to = middle
  }
  return to
}
