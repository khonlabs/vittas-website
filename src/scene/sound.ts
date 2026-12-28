import { clamp } from './math'

/** The sound of the film, made in the browser: the rush of the traffic, a door that opens, and a hum where it broke. */
export function createSound() {
  let on = false
  let player: ReturnType<typeof createPlayer> | undefined

  return {
    /** Browsers only allow sound after a click, so nothing is made before that. */
    toggle() {
      on = !on
      player ??= createPlayer()
      if (on) void player.audio.resume()
      player.all.gain.setTargetAtTime(on ? 0.55 : 0, player.audio.currentTime, 0.12)
      return on
    },

    /** `red` is how much of the red light can be seen, from 0 to 1. */
    follow(speed: number, red: number) {
      if (!on || !player) return
      const { audio, rush, tone, hum } = player
      const fast = clamp(Math.abs(speed) / 60)
      rush.gain.setTargetAtTime(0.1 + fast * 0.9, audio.currentTime, 0.15)
      tone.frequency.setTargetAtTime(160 + fast * 900, audio.currentTime, 0.15)
      hum.gain.setTargetAtTime(red * 0.16, audio.currentTime, 0.25)
    },

    /** A door that opens, or the wall behind the last one. */
    door(wall: boolean) {
      if (!on || !player) return
      const { audio, all } = player
      const now = audio.currentTime
      const voice = audio.createOscillator()
      const loud = audio.createGain()
      voice.type = wall ? 'sawtooth' : 'sine'
      voice.frequency.setValueAtTime(wall ? 92 : 170, now)
      voice.frequency.exponentialRampToValueAtTime(wall ? 30 : 58, now + 0.2)
      loud.gain.setValueAtTime(wall ? 0.5 : 0.34, now)
      loud.gain.exponentialRampToValueAtTime(0.001, now + (wall ? 1.1 : 0.32))
      voice.connect(loud).connect(all)
      voice.start(now)
      voice.stop(now + 1.2)
    },

    stop() {
      void player?.audio.close()
    },
  }
}

function createPlayer() {
  const audio = new AudioContext()
  const all = audio.createGain()
  all.gain.value = 0
  all.connect(audio.destination)

  const noise = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate)
  const samples = noise.getChannelData(0)
  let brown = 0
  for (let i = 0; i < samples.length; i++) {
    brown = (brown + 0.03 * (Math.random() * 2 - 1)) / 1.03
    samples[i] = brown * 3.2
  }
  const wind = audio.createBufferSource()
  wind.buffer = noise
  wind.loop = true
  const tone = audio.createBiquadFilter()
  tone.type = 'bandpass'
  tone.Q.value = 0.7
  const rush = audio.createGain()
  rush.gain.value = 0
  wind.connect(tone).connect(rush).connect(all)
  wind.start()

  const hum = audio.createGain()
  hum.gain.value = 0
  const low = audio.createBiquadFilter()
  low.type = 'lowpass'
  low.frequency.value = 190
  for (const frequency of [54, 54.6, 81.4]) {
    const voice = audio.createOscillator()
    voice.type = 'sawtooth'
    voice.frequency.value = frequency
    voice.connect(low)
    voice.start()
  }
  low.connect(hum).connect(all)
  return { audio, all, rush, tone, hum }
}
