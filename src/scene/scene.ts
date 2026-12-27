import { Box, Camera, Mesh, Program, Renderer, Transform } from 'ogl'
import { createFormation, FAILED_Z, WALL } from './formation'
import { fragment, vertex } from './shaders'

/** How far the visitor has scrolled through the story, each from 0 to 1. */
export type Story = {
  /** The logo comes apart into traffic. */
  scatter: number
  /** All requests step back but the failed one. */
  focus: number
  /** The failed request opens and becomes a line across the page. */
  open: number
}

const BACKGROUND = [12 / 255, 14 / 255, 16 / 255]
const RED = [244 / 255, 33 / 255, 46 / 255]
const DISTANCE = 46
const FIELD_OF_VIEW = 32

const mix = (from: number, to: number, share: number) => from + (to - from) * share

const HALF_VIEW = Math.tan((FIELD_OF_VIEW * Math.PI) / 360)

/** The logo fills the width of a narrow screen, above the text. */
function portraitHome(aspect: number) {
  const distance = Math.max(15.5 / (HALF_VIEW * aspect), 92)
  return { x: 0, y: HALF_VIEW * distance * 0.5, distance }
}

export type SceneState = 'running' | 'failed'

type Options = {
  canvas: HTMLCanvasElement
  /** Read once per frame. */
  story: () => Story
  /** One still picture, for people who prefer less motion. */
  still: boolean
  onState: (state: SceneState) => void
}

/** Draws the opening scene until the function it returns is called. Fails when the browser has no WebGL 2. */
export function startScene(options: Options): (() => void) | undefined {
  try {
    return draw(options)
  } catch (error) {
    console.warn('The opening scene needs WebGL 2.', error)
    options.onState('failed')
  }
}

function draw({ canvas, story, still, onState }: Options) {
  const small = window.innerWidth < 768
  const renderer = new Renderer({
    canvas,
    dpr: Math.min(window.devicePixelRatio, small ? 2 : 1.75),
    antialias: true,
    webgl: 2,
    powerPreference: 'high-performance',
  })
  const { gl } = renderer
  if (!renderer.isWebgl2) throw new Error('This browser has no WebGL 2')
  gl.clearColor(BACKGROUND[0]!, BACKGROUND[1]!, BACKGROUND[2]!, 1)

  const formation = createFormation(small ? 500 : 1300)
  const instanced = (data: Float32Array, size: number) => ({ instanced: 1, size, data })
  const geometry = new Box(gl, {
    attributes: {
      logo: instanced(formation.logo, 3),
      logoSize: instanced(formation.logoSize, 3),
      wall: instanced(formation.wall, 3),
      wallSize: instanced(formation.wallSize, 3),
      traits: instanced(formation.traits, 4),
      failed: instanced(formation.failed, 1),
    },
  })
  const uniforms = {
    uTime: { value: 0 },
    uArrive: { value: 0 },
    uScatter: { value: 0 },
    uFocus: { value: 0 },
    uOpen: { value: 0 },
    uCalm: { value: 0 },
    uStream: { value: 0 },
    uWall: { value: [WALL.x, WALL.y] },
    uDistance: { value: DISTANCE },
    uPointer: { value: [0, 0, 0] },
    uBackground: { value: BACKGROUND },
    uRed: { value: RED },
  }
  const program = new Program(gl, { vertex, fragment, uniforms })
  const root = new Transform()
  const bars = new Mesh(gl, { geometry, program, frustumCulled: false })
  bars.setParent(root)
  const camera = new Camera(gl, { fov: FIELD_OF_VIEW, near: 1, far: 240 })

  /** Where the logo stands while the text is next to it, and on a phone above it. */
  let home = { x: 0, y: 0, distance: DISTANCE }
  /** How close the camera goes to the failed request. */
  let closeUp = 13
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    renderer.setSize(width, height)
    // `setSize` also sets a style, which would keep the canvas from following the page
    canvas.style.width = ''
    canvas.style.height = ''
    const aspect = width / height
    camera.perspective({ aspect })
    closeUp = Math.max(13, 15 / aspect)
    const halfHeight = HALF_VIEW * DISTANCE
    home =
      aspect > 1.05
        ? { x: Math.min(halfHeight * aspect * 0.5, 14), y: 1, distance: DISTANCE * 1.16 }
        : portraitHome(aspect)
  }

  const pointer = { x: 0, y: 0, on: 0 }
  const seen = { x: 0, y: 0, on: 0 }
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    pointer.y = 1 - (event.clientY / window.innerHeight) * 2
    pointer.on = 1
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  const current: Story = { scatter: 0, focus: 0, open: 0 }
  let last = 0
  let time = 0
  let stream = 0
  let visible = true
  let frame = 0
  let ready = false

  const drawFrame = (now: number) => {
    const step = last ? Math.min((now - last) / 1000, 0.05) : 0
    last = now
    time += step
    const target = story()
    // Follows the scroll with a little weight, so a mouse wheel doesn't make it jump
    const follow = still ? 1 : 1 - Math.exp(-step * 9)
    for (const key of ['scatter', 'focus', 'open'] as const)
      current[key] = mix(current[key], target[key], ready ? follow : 1)
    const drift = still ? 0 : 1 - Math.exp(-step * 4)
    for (const key of ['x', 'y', 'on'] as const) seen[key] = mix(seen[key], pointer[key], drift)
    // Traffic slows down until it stands still, to look at one request
    stream += step * mix(2.6, 13, current.scatter) * (1 - current.focus * 0.985)

    const { scatter, focus, open } = current
    const apart = scatter * scatter * (3 - 2 * scatter)
    bars.position.set(mix(home.x, 0, apart), mix(home.y, 0, apart), 0)
    bars.rotation.y = mix(-0.5 + seen.x * 0.16, -0.16 + seen.x * 0.05, apart) * (1 - focus)
    bars.rotation.x = mix(0.13 - seen.y * 0.09, 0.04, apart) * (1 - focus)

    const distance = mix(mix(home.distance, 36, apart), closeUp, focus * focus)
    // At the end the opened request lies on the lower edge of the view, where the next section starts
    const halfHeight = HALF_VIEW * distance
    camera.position.set(0, (halfHeight * (distance - FAILED_Z) * open) / distance, distance)
    uniforms.uDistance.value = mix(distance, 30, focus)

    // The light of the pointer, on the plane the logo stands on
    const aspect = canvas.width / canvas.height
    uniforms.uPointer.value = [
      seen.x * halfHeight * aspect - bars.position.x,
      seen.y * halfHeight - bars.position.y,
      seen.on * (1 - focus),
    ]
    uniforms.uTime.value = still ? 2 : time
    uniforms.uArrive.value = still ? 2 : time * 0.62
    uniforms.uStream.value = stream
    uniforms.uScatter.value = scatter
    uniforms.uFocus.value = focus
    uniforms.uOpen.value = open
    uniforms.uCalm.value = scatter
    renderer.render({ scene: root, camera })
    if (!ready) {
      ready = true
      onState('running')
    }
  }

  resize()
  const observer = new ResizeObserver(() => {
    resize()
    // Setting the size clears the canvas, and a still picture has no next frame that would fill it again
    if (still) drawFrame(0)
  })
  observer.observe(canvas)

  const loop = (now: number) => {
    drawFrame(now)
    frame = visible && !still ? requestAnimationFrame(loop) : 0
  }
  const resume = () => {
    if (frame || !visible) return
    last = 0
    frame = requestAnimationFrame(loop)
  }
  // Costs nothing once it is scrolled away
  const watcher = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    resume()
  })
  watcher.observe(canvas)

  return () => {
    visible = false
    cancelAnimationFrame(frame)
    observer.disconnect()
    watcher.disconnect()
    window.removeEventListener('pointermove', onPointer)
  }
}
