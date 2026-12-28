/** Runs the film while the page is scrolled through it, and shows the texts at their moment. */
import { LAST } from '~/data/trace'
import { createFilm } from './film'
import { clamp, range, smooth, type Vector } from './math'
import { createSound } from './sound'
import {
  chapterAt,
  type ChapterId,
  CHAPTERS,
  CURTAIN,
  endPose,
  pace,
  pose,
  restAt,
  stepAt,
  type View,
} from './story'
import { GATE, REQUEST } from './world'

/**
 * How the film is shown, as `data-mode` of the page:
 * - `film` moves with the scroll
 * - `still` is for people who asked for less movement, with one screen for each chapter
 * - `plain` has no picture, and the texts stand below each other. The page starts with it
 */
export const PICK_MODE = `if (window.WebGL2RenderingContext) document.documentElement.dataset.mode = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'still' : 'film'`

type Page = {
  canvas: HTMLCanvasElement
  /** The section that is scrolled through. */
  film: HTMLElement
  /** The end of the page, where the scene can be seen again. */
  end: HTMLElement
}

type Events = {
  onStep: (step: number) => void
  onChapter: (chapter: number) => void
  onPlay: (playing: boolean) => void
}

/** In milliseconds. The page opens with a 200, and a moment later it isn't one anymore. */
const BREAKS_AFTER = 1300
/** Frames that take longer than this on average, in seconds, are drawn with fewer pixels. */
const SLOW_FRAME = 0.0245
const FRAMES_TO_JUDGE = 40

const find = (parent: Element, selector: string) => parent.querySelector<HTMLElement>(selector)!

/** Shows only the texts. The section gets much shorter then, so the reader is taken along to where they were. */
function showPlain(section: HTMLElement) {
  const { top, bottom, height } = section.getBoundingClientRect()
  const view = document.documentElement.clientHeight
  document.documentElement.dataset.mode = 'plain'
  if (bottom < view / 2) {
    window.scrollBy({ top: section.getBoundingClientRect().bottom - bottom, behavior: 'instant' })
  } else if (top < 0) {
    const chapter = chapterAt(-top / (height - view))
    section.querySelectorAll('[data-chapter]')[chapter].scrollIntoView({ behavior: 'instant' })
  }
}

/** Returns nothing where the browser can't draw the film. */
export function startStage({ canvas, film: section, end }: Page, on: Events) {
  const root = document.documentElement
  const film =
    root.dataset.mode === 'plain'
      ? undefined
      : createFilm(canvas, Math.min(window.innerWidth, window.innerHeight) < 600)
  if (!film) {
    showPlain(section)
    return
  }

  const still = root.dataset.mode === 'still'
  const sound = createSound()
  const life = new AbortController()
  const { signal } = life
  let gone = false

  const room = find(section, '.stage')
  const captions = [...section.querySelectorAll<HTMLElement>('[data-chapter]')]
  const scrim = find(section, '.scrim')
  const player = find(section, '.player')
  const segments = [...section.querySelectorAll<HTMLElement>('.chapters button')]
  const requestLabel = find(section, '[data-pin="request"]')
  const gateLabel = find(section, '[data-pin="gate"]')

  let width = 1
  let height = 1
  /** Where the numerals stand, as parts of the canvas. The page keeps an empty box for them. */
  let frames: Record<'front' | 'end', View['frame']>
  const measure = () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const place = (box: DOMRect, top: number) => ({
      x: (box.left + box.width / 2) / width,
      y: (top + box.height / 2) / height,
      width: box.width / width,
    })
    const front = find(section, '.numerals').getBoundingClientRect()
    const calm = find(end, '.numerals').getBoundingClientRect()
    frames = {
      front: place(front, front.top - room.getBoundingClientRect().top),
      end: place(calm, root.clientHeight - (end.getBoundingClientRect().bottom - calm.top)),
    }
  }

  const length = () => section.offsetHeight - root.clientHeight
  const scrolled = () => clamp(-section.getBoundingClientRect().top / Math.max(1, length()))
  const topOf = (part: number) => section.offsetTop + part * length()

  const pointer = { x: 0, y: 0 }
  const pointed = { x: 0, y: 0 }
  let p = 0
  let stream = 40
  let slide = 12
  let time = 0
  let broken = still ? 1 : 0

  let step = -1
  let chapter = -1
  /** Shows the texts of this moment. */
  const tell = () => {
    for (const caption of captions) {
      const [from, to] = CHAPTERS.find(({ id }) => id === (caption.dataset.chapter as ChapterId))!.text
      const shown = still
        ? Number(p >= from && p <= to)
        : smooth(from, from + 0.014, p) * (1 - smooth(to - 0.014, to, p))
      caption.style.opacity = String(shown)
      caption.style.visibility = shown > 0.01 ? 'visible' : 'hidden'
    }
    const over = 1 - smooth(CURTAIN, 0.98, p)
    scrim.style.opacity = String(still ? Number(p > 0) : smooth(0.13, 0.17, p) * over)
    player.style.opacity = String(over)
    player.style.visibility = over > 0 ? 'visible' : 'hidden'
    segments.forEach((segment, i) =>
      segment.style.setProperty(
        '--done',
        String(range(CHAPTERS[i].from, CHAPTERS[i + 1]?.from ?? CURTAIN, p)),
      ),
    )

    const nextChapter = chapterAt(p)
    if (nextChapter !== chapter) on.onChapter((chapter = nextChapter))
    const nextStep = stepAt(p)
    if (nextStep === step) return
    if (step >= 0 && p > 0.53 && p < 0.79) sound.door(nextStep === LAST)
    on.onStep((step = nextStep))
  }

  /** Keeps a label at a point of the scene. */
  const pin = (label: HTMLElement, point: Vector, shown: number) => {
    const at = film.locate(point)
    label.style.visibility = shown > 0.01 && at.w > 0 ? 'visible' : 'hidden'
    if (shown <= 0.01) return
    const x = clamp(at.x * width - label.offsetWidth / 2, 12, width - label.offsetWidth - 12)
    const y = Math.max(76, at.y * height - label.offsetHeight - 14)
    label.style.opacity = String(shown)
    label.style.transform = `translate(${x}px, ${y}px)`
  }

  /** Draws the moment that the page is scrolled to. Returns whether any of the scene can be seen. */
  const draw = (passed: number) => {
    if (gone) return false
    const view = { aspect: width / height, pointer, time }
    slide += passed * 1.3
    if (section.getBoundingClientRect().bottom > 1) {
      tell()
      const now = pose(p, { ...view, frame: frames.front }, broken)
      stream += now.speed * passed
      film.draw(now, { stream, slide, time })
      pin(
        requestLabel,
        [REQUEST.x, REQUEST.y + 0.6, 0],
        still ? Number(p > 0.3 && p < 0.4) : smooth(0.33, 0.35, p) * (1 - smooth(0.39, 0.405, p)),
      )
      pin(
        gateLabel,
        [GATE.x, GATE.height, 0],
        still ? Number(p > 0.9) : smooth(0.922, 0.935, p) * (1 - smooth(CURTAIN, 0.975, p)),
      )
      const red =
        p > 0.2 ? smooth(0.765, 0.79, p) * (1 - smooth(0.855, 0.87, p)) : broken * (1 - smooth(0.08, 0.13, p))
      sound.follow(now.speed, red)
      return true
    }
    if (end.getBoundingClientRect().top >= root.clientHeight) return false
    stream += passed * 5
    film.draw(endPose({ ...view, frame: frames.end }), { stream, slide, time })
    sound.follow(5, 0)
    return true
  }

  let playing = false
  let playhead = 0
  const play = (next: boolean) => {
    if (playing === next) return
    playing = next
    playhead = scrolled()
    on.onPlay(playing)
  }

  /** In the version without movement a step can be picked by hand, until the page is scrolled to another chapter. */
  let picked: number | undefined
  const update = () => {
    const nearest = Math.min(CHAPTERS.length - 1, Math.round(scrolled() * (CHAPTERS.length - 1)))
    if (picked !== undefined && chapterAt(picked) !== nearest) picked = undefined
    p = picked ?? CHAPTERS[nearest].rest
    draw(0)
  }

  const goTo = (point: number) => {
    play(false)
    if (still) {
      picked = point
      window.scrollTo({ top: topOf(chapterAt(point) / (CHAPTERS.length - 1)), behavior: 'instant' })
      update()
    } else window.scrollTo({ top: topOf(point), behavior: 'smooth' })
  }

  const stop = () => {
    gone = true
    life.abort()
    resizes.disconnect()
    sound.stop()
  }
  // The browser can take the graphics chip away, for example when it needs the memory
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      play(false)
      stop()
      showPlain(section)
    },
    { signal },
  )

  const fit = () => {
    if (gone || canvas.clientWidth === 0) return
    film.resize(canvas.clientWidth, canvas.clientHeight)
    measure()
    if (still) draw(0)
  }
  let waiting = 0
  const resizes = new ResizeObserver(() => {
    cancelAnimationFrame(waiting)
    waiting = requestAnimationFrame(fit)
  })
  measure()
  resizes.observe(canvas)
  // The names above the doors are drawn with the font of the page
  const fonts = [
    document.fonts.load('600 20px "Hubot Sans Variable"', 'a'),
    document.fonts.load('600 20px "Plain Zero"', '0'),
  ]
  void Promise.allSettled(fonts).then(() => {
    if (gone) return
    film.write()
    measure()
    if (still) draw(0)
  })

  if (still) {
    window.addEventListener('scroll', update, { passive: true, signal })
    update()
  } else {
    window.addEventListener(
      'pointermove',
      ({ pointerType, clientX, clientY }) => {
        if (pointerType !== 'mouse') return
        pointed.x = (clientX / window.innerWidth) * 2 - 1
        pointed.y = 1 - (clientY / window.innerHeight) * 2
      },
      { passive: true, signal },
    )
    // Whoever scrolls takes over
    for (const type of ['wheel', 'touchmove'] as const)
      window.addEventListener(type, () => play(false), { passive: true, signal })
    window.addEventListener(
      'keydown',
      ({ key }) => {
        if (!['Tab', 'Enter', ' ', 'Shift'].includes(key)) play(false)
      },
      { signal },
    )

    p = scrolled()
    const born = performance.now()
    let last = born
    const judged = { frames: 0, passed: 0 }
    const tick = (now: number) => {
      if (gone) return
      requestAnimationFrame(tick)
      const real = (now - last) / 1000
      // After a pause everything goes on from where it was
      const passed = Math.min(0.05, real)
      last = now
      time += passed

      if (playing) {
        playhead += pace(playhead) * passed
        if (playhead >= 1) {
          play(false)
          window.scrollTo({ top: section.offsetTop + section.offsetHeight, behavior: 'smooth' })
        } else window.scrollTo({ top: topOf(playhead), behavior: 'instant' })
      }
      const goal = scrolled()
      p += (goal - p) * (1 - Math.exp(-Math.min(0.3, real) * (playing ? 30 : 6.5)))
      if (Math.abs(goal - p) < 0.00002) p = goal
      const ease = 1 - Math.exp(-passed * 3)
      pointer.x += (pointed.x - pointer.x) * ease
      pointer.y += (pointed.y - pointer.y) * ease
      if (now - born > BREAKS_AFTER) broken = Math.min(1, broken + passed / 0.95)

      if (!draw(passed) || real > 0.5 || now - born < 1500) return
      judged.passed += real
      if (++judged.frames < FRAMES_TO_JUDGE) return
      if (judged.passed / judged.frames > SLOW_FRAME) film.simplify()
      judged.frames = judged.passed = 0
    }
    requestAnimationFrame(tick)
  }

  return {
    stop,
    toggle: () => play(!playing),
    toggleSound: () => sound.toggle(),
    goToChapter: (index: number) => goTo(CHAPTERS[index].rest),
    goToStep: (index: number) => goTo(restAt(index)),
  }
}

export type Stage = NonNullable<ReturnType<typeof startStage>>
