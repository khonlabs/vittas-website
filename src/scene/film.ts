/** Draws the film with WebGL 2, without a library. */
import { formatMs } from '~/data/steps'
import { LAST, TRACE } from '~/data/trace'
import { clamp, invert, lookAt, type Matrix, multiply, perspective, project, type Vector } from './math'
import * as shaders from './shaders'
import type { Pose } from './story'
import {
  addDust,
  addGate,
  addNumerals,
  addRequest,
  addTraffic,
  Bars,
  createTraffic,
  doorAt,
  DOORS,
  FLOATS,
} from './world'

const NEAR = 0.4
const FAR = 300
/** How sharp the picture is, from the best to what a slow graphics chip can draw. */
const QUALITY = [
  { density: 1.75, samples: 4 },
  { density: 1.25, samples: 4 },
  { density: 1, samples: 2 },
  { density: 0.75, samples: 0 },
  { density: 0.55, samples: 0 },
]
const BLOOMS = 6

const PROGRAMS = {
  bar: [shaders.BAR_VERTEX, shaders.BAR_FRAGMENT],
  sky: [shaders.SCREEN_VERTEX, shaders.SKY_FRAGMENT],
  floor: [shaders.FLOOR_VERTEX, shaders.FLOOR_FRAGMENT],
  word: [shaders.WORD_VERTEX, shaders.WORD_FRAGMENT],
  seen: [shaders.SCREEN_VERTEX, shaders.SEEN_FRAGMENT],
  smear: [shaders.SCREEN_VERTEX, shaders.SMEAR_FRAGMENT],
  air: [shaders.SCREEN_VERTEX, shaders.AIR_FRAGMENT],
  shrink: [shaders.SCREEN_VERTEX, shaders.SHRINK_FRAGMENT],
  grow: [shaders.SCREEN_VERTEX, shaders.GROW_FRAGMENT],
  final: [shaders.SCREEN_VERTEX, shaders.FINAL_FRAGMENT],
}
type ProgramName = keyof typeof PROGRAMS
type Values = Record<string, number | number[] | WebGLTexture>
type Format = { inner: number }
/** A picture that can be drawn into. */
type Target = {
  frame: WebGLFramebuffer
  size: [number, number]
  color?: WebGLTexture
  depth?: WebGLTexture
}

/** How far everything has moved by itself. */
export type Clock = {
  /** The traffic. */
  stream: number
  /** The bars of the numerals. */
  slide: number
  /** In seconds. */
  time: number
}
export type Film = NonNullable<ReturnType<typeof createFilm>>

/** Returns nothing where the browser can't draw it. */
export function createFilm(canvas: HTMLCanvasElement, small: boolean) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!gl) return
  // Light needs numbers above 1. Without them it still works, but it looks flatter
  const float = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
  const plain: Format = { inner: gl.RGBA8 }
  const deep: Format = float ? { inner: gl.RGBA16F } : plain

  const programs = compile(gl)
  if (!programs) return
  /** Picks a program and gives it its values. Textures get their units in the order they come in. */
  const use = (name: ProgramName, values: Values) => {
    const { program, uniforms } = programs[name]
    gl.useProgram(program)
    let unit = 0
    for (const [key, value] of Object.entries(values)) {
      const uniform = uniforms.get(key)
      if (!uniform) continue
      const { at, type } = uniform
      if (type === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, value as WebGLTexture)
        gl.uniform1i(at, unit++)
      } else if (type === gl.FLOAT) gl.uniform1f(at, value as number)
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, value as number[])
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, value as number[])
      else if (type === gl.FLOAT_VEC4) gl.uniform4fv(at, value as number[])
      else if (type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(at, false, value as number[])
    }
  }

  // One box, drawn once for every bar
  const bars = new Bars(small ? 2600 : 4600)
  const box = gl.createVertexArray()
  gl.bindVertexArray(box)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(boxCorners()), gl.STATIC_DRAW)
  for (const at of [0, 1]) {
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 24, at * 12)
  }
  const instances = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, instances)
  gl.bufferData(gl.ARRAY_BUFFER, bars.data.byteLength, gl.DYNAMIC_DRAW)
  for (const [at, length, offset] of [
    [2, 3, 0],
    [3, 3, 3],
    [4, 4, 6],
  ]) {
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, length, gl.FLOAT, false, FLOATS * 4, offset * 4)
    gl.vertexAttribDivisor(at, 1)
  }
  const nothing = gl.createVertexArray()

  let release: (() => void)[] = []
  const texture = ([width, height]: [number, number], { inner }: Format, filter: number, mips = false) => {
    const made = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, made)
    gl.texStorage2D(gl.TEXTURE_2D, mips ? 4 : 1, inner, width, height)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    release.push(() => gl.deleteTexture(made))
    return made
  }
  const target = (
    width: number,
    height: number,
    format: Format,
    { depth, mips, samples = 0 }: { depth?: 'texture' | 'buffer'; mips?: boolean; samples?: number } = {},
  ): Target => {
    const size: [number, number] = [Math.max(1, Math.round(width)), Math.max(1, Math.round(height))]
    const frame = gl.createFramebuffer()
    release.push(() => gl.deleteFramebuffer(frame))
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    const buffer = (kind: number, at: number) => {
      const made = gl.createRenderbuffer()
      gl.bindRenderbuffer(gl.RENDERBUFFER, made)
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, kind, ...size)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, made)
      release.push(() => gl.deleteRenderbuffer(made))
    }
    const attach = (made: WebGLTexture, at: number) => {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, made, 0)
      return made
    }
    const out: Target = { frame, size }
    if (samples) buffer(format.inner, gl.COLOR_ATTACHMENT0)
    else out.color = attach(texture(size, format, gl.LINEAR, mips), gl.COLOR_ATTACHMENT0)
    if (depth === 'texture')
      out.depth = attach(texture(size, { inner: gl.DEPTH_COMPONENT24 }, gl.NEAREST), gl.DEPTH_ATTACHMENT)
    else if (depth) buffer(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT)
    return out
  }

  let quality = small ? 1 : 0
  let size: [number, number] = [canvas.clientWidth, canvas.clientHeight]
  const createTargets = () => {
    const { density, samples } = QUALITY[quality]
    const dpr = Math.min(window.devicePixelRatio || 1, density)
    canvas.width = Math.max(1, Math.round(size[0] * dpr))
    canvas.height = Math.max(1, Math.round(size[1] * dpr))
    const { width: w, height: h } = canvas
    for (const free of release) free()
    release = []
    const possible = gl.getInternalformatParameter(gl.RENDERBUFFER, deep.inner, gl.SAMPLES)
    const many = Math.min(samples, possible[0] ?? 0)
    return {
      mirror: target(w / 2, h / 2, deep, { depth: 'buffer', mips: true }),
      sharp: many ? target(w, h, deep, { depth: 'buffer', samples: many }) : undefined,
      scene: target(w, h, deep, { depth: 'texture' }),
      seen: [0, 1].map(() => target(w / 3, h / 3, plain)),
      lit: target(w, h, deep),
      bloom: Array.from({ length: BLOOMS }, (_, i) => target(w / 2 ** (i + 1), h / 2 ** (i + 1), deep)),
    }
  }
  let targets = createTargets()

  const words = createWords(gl)
  const traffic = createTraffic(small ? 850 : 1700)
  const into = (to?: Target) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.frame : null)
    gl.viewport(0, 0, ...(to ? to.size : ([canvas.width, canvas.height] as const)))
  }
  /** Draws a program over a whole picture, or over the canvas. */
  const fill = (to: Target | undefined, name: ProgramName, values: Values) => {
    into(to)
    gl.disable(gl.DEPTH_TEST)
    gl.bindVertexArray(nothing)
    use(name, values)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  let view: Matrix = multiply(perspective(40, 1, NEAR, FAR, [0, 0]), lookAt([0, 0, 1], [0, 0, 0], 0))

  /** The names above the doors that are close enough to be read. */
  const drawWords = (eye: Vector, shown: number) => {
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(false)
    for (let index = LAST - 1; index >= 0; index--) {
      const away = doorAt(index) - eye[0]
      if (away < 1 || away > 40) continue
      const { height, up, thick, kind } = DOORS[index]
      const front =
        kind === 'request' ? 0.56 + thick * 0.2 : kind === 'external' ? 2.1 : kind === 'provider' ? 0.8 : 0
      const width = 5.6 - index * 0.1
      const y = (height + up) / 2
      const close = clamp((away - 2) / 2) * clamp((30 - away) / 14)
      // Gone before it comes behind the bar at the top of the page
      const seen = clamp((project(view, [doorAt(index), y, 0]).y - 0.09) / 0.07)
      const ink = close * seen * shown
      use('word', {
        uView: view,
        uPlace: [doorAt(index) - thick / 2 - front - 0.03, y - 0.08, 0, 0],
        uSize: [width, (width * WORDS.row) / WORDS.width],
        uRow: [index / TRACE.length, (index + 1) / TRACE.length],
        uWords: words.texture,
        uInk: [1.7 * ink, 1.66 * ink, 1.6 * ink],
      })
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.depthMask(true)
    gl.disable(gl.BLEND)
  }

  return {
    resize(width: number, height: number) {
      size = [width, height]
      targets = createTargets()
    },

    /** Draws fewer pixels from now on, as far as that goes. */
    simplify() {
      if (quality === QUALITY.length - 1) return
      quality += 1
      targets = createTargets()
    },

    draw(pose: Pose, { stream, slide, time }: Clock) {
      const { eye, lamp } = pose
      bars.count = 0
      addNumerals(bars, pose.numerals, slide, small ? 2 : 3)
      addRequest(bars, pose.request, eye[0])
      addGate(bars, pose.gate)
      addTraffic(bars, traffic, pose.traffic, eye, stream)
      addDust(bars, small ? 160 : 420, eye, pose.frozen ? 0 : time, pose.frozen ? 0 : stream)
      gl.bindBuffer(gl.ARRAY_BUFFER, instances)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, bars.data, 0, bars.count * FLOATS)

      const aspect = canvas.width / canvas.height
      view = multiply(
        perspective(pose.fov, aspect, NEAR, FAR, pose.shift),
        lookAt(eye, pose.target, pose.roll),
      )
      const toWorld = invert(view)
      const light = {
        uLamp: lamp,
        uLight: pose.light,
        uReach: pose.reach,
        uDust: pose.dust,
        uLampSize: pose.lampSize,
      }
      const drawBars = (side: 1 | -1) => {
        gl.enable(gl.DEPTH_TEST)
        gl.bindVertexArray(box)
        use('bar', {
          ...light,
          uView: view,
          uMirror: side,
          uEye: [eye[0], eye[1] * side, eye[2]],
          uFill: 0.016,
        })
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, bars.count)
      }

      // What the wet floor shows
      const { mirror, scene, sharp, seen, lit, bloom } = targets
      fill(mirror, 'sky', { ...light, uToWorld: toWorld, uEye: [eye[0], -eye[1], eye[2]] })
      gl.clear(gl.DEPTH_BUFFER_BIT)
      drawBars(-1)
      gl.bindTexture(gl.TEXTURE_2D, mirror.color!)
      gl.generateMipmap(gl.TEXTURE_2D)

      into(sharp ?? scene)
      gl.clearColor(0, 0, 0, 1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      drawBars(1)
      gl.bindVertexArray(nothing)
      use('floor', {
        ...light,
        uView: view,
        uEye: eye,
        uMirrored: mirror.color!,
        uScreen: [canvas.width, canvas.height],
      })
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      if (pose.words > 0) drawWords(eye, pose.words)
      if (sharp) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sharp.frame)
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, scene.frame)
        const [w, h] = scene.size
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST)
      }

      // What stands before the lamp is smeared away from it, twice, and that is where the air stays dark
      const at = project(view, lamp)
      const center = [at.x, 1 - at.y]
      fill(seen[0], 'seen', { uDepth: scene.depth!, uRange: [NEAR, FAR], uLampDepth: Math.max(at.w, 0) })
      fill(seen[1], 'smear', { uFrom: seen[0].color!, uCenter: center, uLength: 1 })
      fill(seen[0], 'smear', { uFrom: seen[1].color!, uCenter: center, uLength: 1 / 14 })
      // Without the lamp in the picture there is nothing to smear towards
      const outside = Math.max(Math.abs(at.x - 0.5), Math.abs(at.y - 0.5)) - 0.5
      fill(lit, 'air', {
        ...light,
        uScene: scene.color!,
        uDepth: scene.depth!,
        uShafts: seen[0].color!,
        uToWorld: toWorld,
        uEye: eye,
        uShade: at.w > 0 ? clamp(1 - outside * 1.6) : 0,
      })

      bloom.forEach((to, i) => {
        const from = i ? bloom[i - 1] : lit
        fill(to, 'shrink', { uFrom: from.color!, uFirst: i ? 0 : 1 })
      })
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      for (let i = BLOOMS - 1; i > 0; i--) fill(bloom[i - 1], 'grow', { uFrom: bloom[i].color! })
      gl.disable(gl.BLEND)
      fill(undefined, 'final', {
        uScene: lit.color!,
        uBloom: bloom[0].color!,
        uTime: time,
        uRush: Math.min(1, Math.abs(pose.speed) / 60),
        uFlood: pose.flood,
      })
    },

    /** Where a point of the world is on the canvas, in the picture that was drawn last. */
    locate: (point: Vector) => project(view, point),

    /** Writes the names above the doors again, once the font of the page is there. */
    write: words.write,
  }
}

type Uniforms = Map<string, { at: WebGLUniformLocation; type: number }>

/** Compiles everything at once, so the browser can do it side by side. Returns nothing when one of them fails. */
function compile(gl: WebGL2RenderingContext) {
  const names = Object.keys(PROGRAMS) as ProgramName[]
  const linked = names.map((name) => {
    const program = gl.createProgram()
    PROGRAMS[name].forEach((source, i) => {
      const shader = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    })
    gl.linkProgram(program)
    return { name, program }
  })
  const programs = {} as Record<ProgramName, { program: WebGLProgram; uniforms: Uniforms }>
  for (const { name, program } of linked) {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const logs = gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader)) ?? []
      console.warn(`The film can't be drawn: ${name}`, gl.getProgramInfoLog(program), ...logs)
      return
    }
    const uniforms: Uniforms = new Map()
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const uniform = gl.getActiveUniform(program, i)!
      uniforms.set(uniform.name, { at: gl.getUniformLocation(program, uniform.name)!, type: uniform.type })
    }
    programs[name] = { program, uniforms }
  }
  return programs
}

/** The position and the normal of each corner of a box, as triangles. */
function boxCorners() {
  const corners: number[] = []
  const face = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, -1],
    [1, 1],
    [-1, 1],
  ]
  for (const axis of [0, 1, 2])
    for (const side of [-1, 1])
      for (const [u, v] of face) {
        const position = [0, 0, 0]
        const normal = [0, 0, 0]
        position[axis] = side / 2
        position[(axis + 1) % 3] = u / 2
        position[(axis + 2) % 3] = v / 2
        normal[axis] = side
        corners.push(...position, ...normal)
      }
  return corners
}

/** The picture with the names has one row for each step. */
const WORDS = { width: 1024, row: 128 }

function createWords(gl: WebGL2RenderingContext) {
  const picture = document.createElement('canvas')
  picture.width = WORDS.width
  picture.height = WORDS.row * TRACE.length
  const context = picture.getContext('2d')!
  const texture = gl.createTexture()
  const write = () => {
    context.fillStyle = '#000'
    context.fillRect(0, 0, picture.width, picture.height)
    context.textBaseline = 'middle'
    TRACE.forEach(({ name, duration }, index) => {
      const time = ` ${formatMs(duration)}`
      const measure = (size: number) => {
        context.font = `600 ${size}px "Plain Zero", "Hubot Sans Variable", system-ui, sans-serif`
        return context.measureText(name + time).width
      }
      let size = 82
      while (measure(size) > WORDS.width - 34) size -= 2
      const left = (WORDS.width - measure(size)) / 2
      const y = (index + 0.5) * WORDS.row
      context.fillStyle = '#fff'
      context.fillText(name, left, y)
      context.fillStyle = '#777'
      context.fillText(time, left + context.measureText(name).width, y)
    })
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    // The names are seen at a flat angle
    const angles = gl.getExtension('EXT_texture_filter_anisotropic')
    if (angles) gl.texParameterf(gl.TEXTURE_2D, angles.TEXTURE_MAX_ANISOTROPY_EXT, 8)
  }
  write()
  return { texture, write }
}
