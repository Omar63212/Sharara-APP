// مؤثرات صوتية خفيفة عبر Web Audio — بلا ملفات ولا تكلفة
let ctx = null
let noiseBuf = null

function ac() {
  if (typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return null
      ctx = new AC()
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  } catch (e) {
    return null
  }
}

function blip(freq, when, dur, type, gain) {
  const c = ac()
  if (!c) return
  const t = c.currentTime + when
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type || 'sine'
  osc.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain || 0.07, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(g)
  g.connect(c.destination)
  osc.start(t)
  osc.stop(t + dur + 0.03)
}

function getNoise(c) {
  if (noiseBuf) return noiseBuf
  const len = Math.floor(c.sampleRate * 1.6)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  noiseBuf = buf
  return buf
}

export const sfx = {
  tap() { blip(520, 0, 0.09, 'triangle', 0.05) },
  flip() { blip(760, 0, 0.08, 'square', 0.035); blip(1080, 0.05, 0.1, 'sine', 0.04) },
  tick() { blip(880, 0, 0.1, 'square', 0.04) },
  reveal() {
    blip(392, 0, 0.16, 'sine', 0.06)
    blip(523, 0.1, 0.18, 'sine', 0.06)
    blip(659, 0.2, 0.3, 'sine', 0.06)
  },
  win() {
    ;[523, 659, 784, 1047].forEach((f, i) => blip(f, i * 0.11, 0.28, 'triangle', 0.06))
  },
  wrong() {
    blip(220, 0, 0.22, 'sawtooth', 0.05)
    blip(160, 0.14, 0.3, 'sawtooth', 0.05)
  },
  coin() {
    blip(988, 0, 0.1, 'square', 0.05)
    blip(1319, 0.09, 0.22, 'square', 0.045)
  },

  /* ── القنبلة ── */
  // تكتكة تتسارع: intensity من 0 إلى 1
  bombTick(intensity) {
    const k = Math.max(0, Math.min(1, intensity || 0))
    blip(1400 + k * 900, 0, 0.055, 'square', 0.03 + k * 0.055)
    blip(600 + k * 400, 0.005, 0.04, 'triangle', 0.02 + k * 0.03)
  },
  // دقّة قلب منخفضة في الخلفية
  heartbeat(intensity) {
    const k = Math.max(0, Math.min(1, intensity || 0))
    const c = ac()
    if (!c) return
    const t = c.currentTime
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(72, t)
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.18)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.05 + k * 0.09, t + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26)
    osc.connect(g)
    g.connect(c.destination)
    osc.start(t)
    osc.stop(t + 0.3)
  },
  // انفجار حقيقي: ضجيج منخفض التردد + ارتطام
  boom() {
    const c = ac()
    if (!c) return
    const t = c.currentTime
    const src = c.createBufferSource()
    src.buffer = getNoise(c)
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(1600, t)
    lp.frequency.exponentialRampToValueAtTime(90, t + 0.9)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.42, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15)
    src.connect(lp)
    lp.connect(g)
    g.connect(c.destination)
    src.start(t)
    src.stop(t + 1.3)

    const osc = c.createOscillator()
    const og = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(120, t)
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.7)
    og.gain.setValueAtTime(0.0001, t)
    og.gain.exponentialRampToValueAtTime(0.3, t + 0.02)
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
    osc.connect(og)
    og.connect(c.destination)
    osc.start(t)
    osc.stop(t + 1)
  },
}
