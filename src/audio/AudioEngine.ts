/**
 * Procedural Web Audio API engine — no external MP3 files needed.
 * Generates district-specific ambient soundscapes entirely in the browser.
 */

let ctx: AudioContext | null = null
let masterGain: GainNode | null = null
let currentNodes: AudioNode[] = []
let fadeTimeout: ReturnType<typeof setTimeout> | null = null
let muted = false
let currentDistrict = -1

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0.0, ctx.currentTime)
    masterGain.connect(ctx.destination)
  }
  return ctx
}

function stopAll(fadeMs = 600) {
  if (!masterGain || !ctx) return
  const now = ctx.currentTime
  masterGain.gain.cancelScheduledValues(now)
  masterGain.gain.setValueAtTime(masterGain.gain.value, now)
  masterGain.gain.linearRampToValueAtTime(0, now + fadeMs / 1000)
  if (fadeTimeout) clearTimeout(fadeTimeout)
  fadeTimeout = setTimeout(() => {
    currentNodes.forEach((n) => { try { n.disconnect() } catch { /* ignore */ } })
    currentNodes = []
  }, fadeMs + 100)
}

/** Create an oscillator-based drone layer */
function makeDrone(frequency: number, type: OscillatorType, gainVal: number, detune = 0) {
  const c = getCtx()
  const osc = c.createOscillator()
  const g = c.createGain()
  const filter = c.createBiquadFilter()

  osc.type = type
  osc.frequency.value = frequency
  osc.detune.value = detune
  filter.type = 'lowpass'
  filter.frequency.value = 800
  filter.Q.value = 0.7
  g.gain.value = gainVal

  osc.connect(filter)
  filter.connect(g)
  g.connect(masterGain!)

  osc.start()
  currentNodes.push(osc, filter, g)
  return { osc, gain: g }
}

/** Low-frequency rumble using noise + filter */
function makeRumble(cutoff: number, gainVal: number) {
  const c = getCtx()
  const bufferSize = c.sampleRate * 3
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1

  const source = c.createBufferSource()
  source.buffer = buffer
  source.loop = true

  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = cutoff
  filter.Q.value = 2

  const g = c.createGain()
  g.gain.value = gainVal

  source.connect(filter)
  filter.connect(g)
  g.connect(masterGain!)

  source.start()
  currentNodes.push(source, filter, g)
  return { source, gain: g }
}

/** Slow LFO modulator on a param */
function makeLFO(target: AudioParam, rate: number, depth: number, base: number) {
  const c = getCtx()
  const lfo = c.createOscillator()
  const lfoGain = c.createGain()
  lfo.type = 'sine'
  lfo.frequency.value = rate
  lfoGain.gain.value = depth
  target.setValueAtTime(base, c.currentTime)
  lfo.connect(lfoGain)
  lfoGain.connect(target)
  lfo.start()
  currentNodes.push(lfo, lfoGain)
}

/** District-specific soundscapes */
const SOUNDSCAPES: Record<number, () => void> = {
  // District 0 — warm golden city, sunny hum
  0: () => {
    const d1 = makeDrone(55,  'sine',     0.04)
    const d2 = makeDrone(110, 'sine',     0.025, 3)
    const d3 = makeDrone(220, 'triangle', 0.015)
    makeRumble(120, 0.015)
    makeLFO(d1.gain.gain, 0.08, 0.015, 0.04)
    makeLFO(d2.gain.gain, 0.12, 0.01,  0.025)
    makeLFO(d3.osc.detune, 0.05, 4, 3)
  },
  // District 1 — park, breeze, birds-ish shimmer
  1: () => {
    makeDrone(65,  'sine',     0.035)
    makeDrone(130, 'sine',     0.02, 5)
    const shimmer = makeDrone(880, 'sine', 0.005)
    makeRumble(80, 0.01)
    makeLFO(shimmer.gain.gain, 0.4, 0.004, 0.005)
    makeLFO(shimmer.osc.frequency, 0.2, 8, 880)
  },
  // District 2 — neon skills avenue, synthwave drive
  2: () => {
    const bass = makeDrone(40, 'sawtooth', 0.05)
    const d2   = makeDrone(80, 'square',   0.02)
    const d3   = makeDrone(160,'sine',     0.025)
    const d4   = makeDrone(320,'sine',     0.015, 7)
    makeRumble(60, 0.02)
    makeLFO(bass.gain.gain, 0.5,  0.025, 0.05)
    makeLFO(d2.osc.detune,  0.25, 8,     0)
    makeLFO(d3.gain.gain,   0.33, 0.01,  0.025)
    makeLFO(d4.gain.gain,   0.6,  0.008, 0.015)
  },
  // District 3 — projects plaza, deep cinematic blue hour
  3: () => {
    const bass = makeDrone(35, 'sine', 0.055)
    makeDrone(70,  'sine', 0.03, 2)
    makeDrone(105, 'sine', 0.018)
    makeRumble(50, 0.025)
    makeLFO(bass.gain.gain, 0.07, 0.02, 0.055)
    makeLFO(bass.osc.frequency, 0.04, 1.5, 35)
  },
  // District 4 — contact night, minimal + ethereal
  4: () => {
    const d1 = makeDrone(45,  'sine', 0.04)
    const d2 = makeDrone(540, 'sine', 0.008)
    makeRumble(40, 0.012)
    makeLFO(d1.gain.gain,  0.06, 0.015, 0.04)
    makeLFO(d2.gain.gain,  0.15, 0.005, 0.008)
    makeLFO(d2.osc.frequency, 0.1, 12, 540)
  },
  5: () => SOUNDSCAPES[4](), // reuse night ambience
}

/** Public API */
export function playDistrict(district: number) {
  if (district === currentDistrict) return
  currentDistrict = district
  if (muted) return

  stopAll(500)
  setTimeout(() => {
    if (muted) return
    const c = getCtx()
    if (c.state === 'suspended') c.resume()
    SOUNDSCAPES[district]?.()
    if (masterGain && !muted) {
      const now = c.currentTime
      masterGain.gain.cancelScheduledValues(now)
      masterGain.gain.setValueAtTime(0, now)
      masterGain.gain.linearRampToValueAtTime(0.55, now + 0.8)
    }
  }, 550)
}

export function setMuted(val: boolean) {
  muted = val
  if (!masterGain || !ctx) return
  const now = ctx.currentTime
  masterGain.gain.cancelScheduledValues(now)
  masterGain.gain.setValueAtTime(masterGain.gain.value, now)
  if (val) {
    masterGain.gain.linearRampToValueAtTime(0, now + 0.3)
  } else {
    masterGain.gain.linearRampToValueAtTime(0.55, now + 0.3)
    // Restart soundscape if nothing running
    if (currentNodes.length === 0) playDistrict(currentDistrict)
  }
}

/** Resume audio context after a user interaction (browser policy) */
export function resumeAudio() {
  const c = getCtx()
  if (c.state === 'suspended') c.resume()
}

/** One-shot click/UI sound */
export function playTick(freq = 440, duration = 0.06) {
  if (muted) return
  const c = getCtx()
  if (c.state === 'suspended') return
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  g.gain.setValueAtTime(0.12, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration)
  osc.connect(g)
  g.connect(c.destination)
  osc.start()
  osc.stop(c.currentTime + duration)
}

export function playTransitionWhoosh() {
  if (muted) return
  const c = getCtx()
  if (c.state === 'suspended') return
  const bufSize = c.sampleRate * 0.4
  const buf = c.createBuffer(1, bufSize, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < bufSize; i++) d[i] = Math.random() * 2 - 1
  const source = c.createBufferSource()
  source.buffer = buf
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(200, c.currentTime)
  filter.frequency.linearRampToValueAtTime(2000, c.currentTime + 0.4)
  filter.Q.value = 3
  const g = c.createGain()
  g.gain.setValueAtTime(0.2, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.4)
  source.connect(filter)
  filter.connect(g)
  g.connect(c.destination)
  source.start()
  source.stop(c.currentTime + 0.4)
}
