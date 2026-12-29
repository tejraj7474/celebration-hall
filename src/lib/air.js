// Everything that floats in front of the hall: petals, light dust, balloons, confetti and candle smoke.
const rnd = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const PETALS = [['#fffaf0', '#e3cfae'], ['#fffaf0', '#e6cd9c'], ['#f8d3c8', '#c98a80'], ['#f7b9c4', '#c4667d']]
const PAPER = ['#f4c873', '#d99f3c', '#fff1cf', '#f3b3b8', '#c9474d', '#fffaf0']
const BALLOONS = {
  ivory: ['#fffdf7', '#f1e4d0', '#b99f83'],
  blush: ['#ffe3dd', '#eba5a0', '#9a4f52'],
  rose: ['#f7b4b5', '#c9686f', '#6d2630'],
  gold: ['#fff0bd', '#d29a37', '#6a430d'],
  clear: null,
}
const sprites = {}

function outline(c, r) {
  c.beginPath(); c.moveTo(0, r * 1.28)
  c.bezierCurveTo(-r * 0.62, r * 0.98, -r, r * 0.42, -r, -r * 0.08)
  c.bezierCurveTo(-r, -r * 0.72, -r * 0.56, -r * 1.1, 0, -r * 1.1)
  c.bezierCurveTo(r * 0.56, -r * 1.1, r, -r * 0.72, r, -r * 0.08)
  c.bezierCurveTo(r, r * 0.42, r * 0.62, r * 0.98, 0, r * 1.28); c.closePath()
}

function sprite(kind) {
  if (sprites[kind]) return sprites[kind]
  const S = 260, r = 88, cv = Object.assign(document.createElement('canvas'), { width: S, height: S * 1.2 }), c = cv.getContext('2d')
  c.translate(S / 2, S * 0.5)
  const tone = BALLOONS[kind], edge = tone ? tone[2] : '#8d6a43'
  c.fillStyle = edge; c.beginPath(); c.moveTo(0, r * 1.22); c.lineTo(-r * 0.12, r * 1.42); c.quadraticCurveTo(0, r * 1.36, r * 0.12, r * 1.42); c.fill()
  outline(c, r); c.save(); c.clip()
  const g = c.createRadialGradient(-r * 0.34, -r * 0.46, r * 0.05, -r * 0.1, -r * 0.05, r * 1.4)
  if (tone) { g.addColorStop(0, tone[0]); g.addColorStop(kind === 'gold' ? 0.38 : 0.5, tone[1]); g.addColorStop(1, tone[2]) }
  else { g.addColorStop(0, 'rgba(255,246,226,.10)'); g.addColorStop(0.62, 'rgba(255,238,206,.16)'); g.addColorStop(0.86, 'rgba(255,232,190,.42)'); g.addColorStop(1, 'rgba(190,140,80,.6)') }
  c.fillStyle = g; c.fillRect(-S, -S, S * 2, S * 2)
  if (!tone) for (let i = 0; i < 90; i++) { // gold foil inside, heavier at the bottom
    const a = rnd(0, 6.28), q = Math.sqrt(Math.random()) * r * 0.95
    c.fillStyle = pick(['#f7d98d', '#d9a544', '#fff0c4', '#b87f25']); c.globalAlpha = rnd(0.6, 1)
    c.beginPath(); c.ellipse(Math.cos(a) * q, Math.sin(a) * q * 0.9 + r * 0.25, rnd(2, 5), rnd(1, 3.4), a, 0, 6.28); c.fill()
  }
  c.globalAlpha = 1
  const rim = c.createRadialGradient(r * 0.2, r * 0.2, r * 0.72, r * 0.05, r * 0.02, r * 1.12) // light bounced back from the room
  rim.addColorStop(0, 'rgba(255,214,150,0)'); rim.addColorStop(0.8, 'rgba(255,206,140,.3)'); rim.addColorStop(1, 'rgba(255,206,140,0)')
  c.fillStyle = rim; c.fillRect(-S, -S, S * 2, S * 2)
  const shine = (x, y, w, h, rot, a) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(w, h); const s = c.createRadialGradient(0, 0, 0, 0, 0, 1); s.addColorStop(0, `rgba(255,255,255,${a})`); s.addColorStop(0.45, `rgba(255,255,255,${a * 0.55})`); s.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = s; c.fillRect(-1, -1, 2, 2); c.restore() }
  shine(-r * 0.42, -r * 0.55, r * 0.34, r * 0.2, -0.75, 0.95)
  shine(-r * 0.62, -r * 0.12, r * 0.09, r * 0.2, 0.15, 0.5)
  if (kind === 'gold') shine(r * 0.45, r * 0.35, r * 0.16, r * 0.5, 0.35, 0.5)
  c.restore()
  return (sprites[kind] = cv)
}

export class Air {
  constructor(canvas, { petals = 22, dust = 34 } = {}) {
    this.canvas = canvas; this.c = canvas.getContext('2d')
    this.petals = Array.from({ length: petals }, () => ({ x: Math.random(), y: Math.random(), z: rnd(0.4, 1.3), a: rnd(0, 6), b: rnd(0, 6), va: rnd(0.4, 1.3), vb: rnd(0.6, 1.7), p: rnd(0, 6) }))
    this.dust = Array.from({ length: dust }, () => ({ x: Math.random(), y: Math.random(), r: rnd(1, 5), p: rnd(0, 6), v: rnd(0.004, 0.014) }))
    this.balloons = []; this.paper = []; this.puffs = []
    this.resize()
  }

  resize() {
    const r = Math.min(devicePixelRatio || 1, 1.5)
    this.w = this.canvas.clientWidth; this.h = this.canvas.clientHeight
    this.canvas.width = this.w * r; this.canvas.height = this.h * r; this.c.setTransform(r, 0, 0, r, 0, 0)
  }

  releaseBalloons(n = 14) {
    if (this.balloons.length > 40) return
    const kinds = ['ivory', 'blush', 'gold', 'clear', 'rose', 'ivory', 'clear', 'gold']
    for (let i = 0; i < n; i++) {
      const z = rnd(0.55, 1.15)
      this.balloons.push({ kind: kinds[i % kinds.length], x: (i + rnd(0.1, 0.9)) / n, y: 1.15 + rnd(0, 0.75), z, v: 0, top: rnd(0.15, 0.23) * (0.7 + z * 0.4), p: rnd(0, 6), q: rnd(0.5, 0.9), tilt: 0 })
    }
    this.balloons.sort((a, b) => a.z - b.z)
  }

  throwConfetti(n = 150) {
    if (this.paper.length > 400) return
    const k = Math.sqrt(this.h / 700)
    for (let i = 0; i < n; i++) {
      const left = i % 2, a = rnd(0.95, 1.45), v = rnd(520, 1250) * k
      this.paper.push({ x: left ? -10 : this.w + 10, y: this.h * rnd(0.82, 1), vx: Math.cos(a) * v * (left ? 1 : -1) * rnd(0.5, 1.4), vy: -Math.sin(a) * v, w: rnd(5, 11), h: rnd(4, 8), col: pick(PAPER), a: rnd(0, 6), va: rnd(-5, 5), b: rnd(0, 6), vb: rnd(6, 14), p: rnd(0, 6), round: Math.random() < 0.25 })
    }
  }

  smoke(x, y) { for (let i = 0; i < 9; i++) this.puffs.push({ x, y, age: -i * 0.09, p: rnd(0, 6), s: rnd(0.8, 1.2) }) }

  draw(t, dt, { tint = 0, push = 0, wind = 0, kind = 'petal', colors = PETALS[tint] } = {}) {
    const { c, w: W, h: H } = this
    c.clearRect(0, 0, W, H)
    for (const d of this.dust) {
      d.y -= d.v * dt; if (d.y < -0.03) { d.y = 1.03; d.x = Math.random() }
      const x = (d.x + Math.sin(t * 0.3 + d.p) * 0.02) * W, y = d.y * H, g = c.createRadialGradient(x, y, 0, x, y, d.r * 2.4)
      g.addColorStop(0, '#ffdf9f'); g.addColorStop(1, '#ffdf9f00')
      c.globalAlpha = 0.12 + 0.4 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.1 + d.p * 5), 2); c.fillStyle = g; c.fillRect(x - d.r * 3, y - d.r * 3, d.r * 6, d.r * 6)
    }
    this.puffs = this.puffs.filter((p) => p.age < 2.6)
    for (const p of this.puffs) {
      p.age += dt; if (p.age < 0) continue
      const k = p.age / 2.6, x = p.x + Math.sin(p.age * 3 + p.p) * 9 * k + wind * 30 * k, y = p.y - p.age * 46 * p.s, r = 3 + k * 20, g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, 'rgba(240,226,214,.9)'); g.addColorStop(1, 'rgba(240,226,214,0)')
      c.globalAlpha = 0.26 * Math.sin(Math.PI * Math.min(1, k * 1.1 + 0.06)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2)
    }
    c.globalAlpha = 1
    const size = Math.min(W, H) * 0.12
    this.balloons = this.balloons.filter((b) => b.y > -0.5)
    for (const b of this.balloons) {
      b.v += (b.top - b.v) * dt * 0.9; b.y -= b.v * dt
      const sway = Math.sin(t * b.q + b.p), x = (b.x + sway * 0.022) * W, y = b.y * H, s = size * b.z
      b.tilt += (Math.cos(t * b.q + b.p) * 0.1 - b.tilt) * dt * 2
      if (y > H + s * 2) continue
      c.save(); c.translate(x, y); c.rotate(b.tilt)
      c.strokeStyle = 'rgba(255,236,200,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, s * 0.8)
      for (let i = 1; i <= 14; i++) c.lineTo(Math.sin(i * 0.55 - t * 1.6 + b.p) * i * 0.55 - b.tilt * i * i * 0.5, s * 0.8 + i * s * 0.12)
      c.stroke()
      const k = (s * 2.6) / 260; c.drawImage(sprite(b.kind), -130 * k * 0.8, -130 * k * 0.8, 260 * k * 0.8, 312 * k * 0.8); c.restore()
    }
    this.paper = this.paper.filter((p) => p.y < H + 30)
    for (const p of this.paper) {
      const drag = Math.exp(-dt * 1.9); p.vx *= drag; p.vy = p.vy * drag + 520 * dt; if (p.vy > 120) p.vy = 120 + (p.vy - 120) * 0.9
      p.x += (p.vx + Math.sin(t * 2.4 + p.p) * 38) * dt; p.y += p.vy * dt; p.a += p.va * dt; p.b += p.vb * dt
      const f = Math.cos(p.b); c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.max(0.12, Math.abs(f)))
      c.fillStyle = p.col; if (p.round) { c.beginPath(); c.arc(0, 0, p.h * 0.6, 0, 6.28); c.fill() } else c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      if (f > 0.8) { c.globalAlpha = (f - 0.8) * 3; c.fillStyle = '#fff'; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h) } else if (f < 0) { c.globalAlpha = 0.28; c.fillStyle = '#3a1208'; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h) }
      c.restore()
    }
    for (const p of this.petals) {
      const sw = Math.sin(t * 0.8 + p.p)
      p.y += dt * (0.035 + 0.02 * Math.abs(Math.cos(p.b))) * p.z + push * 0.0006 * p.z; p.x += dt * (sw * 0.022 + 0.006 + wind * 0.25) * p.z; p.a += p.va * dt; p.b += p.vb * dt
      if (p.y > 1.06) { p.y = -0.06; p.x = Math.random() } if (p.y < -0.08) p.y = 1.05; if (p.x > 1.05) p.x = -0.04; if (p.x < -0.05) p.x = 1.04
      const s = Math.min(9, W / 70 + 3) * p.z, k = Math.cos(p.b)
      c.save(); c.translate(p.x * W, p.y * H); c.rotate(p.a + sw * 0.5); c.scale(1, 0.25 + 0.75 * Math.abs(k)); c.globalAlpha = 0.88
      const g = c.createLinearGradient(0, -s, 0, s); g.addColorStop(k > 0 ? 0 : 1, colors[0]); g.addColorStop(k > 0 ? 1 : 0, colors[1]); c.fillStyle = g
      if (kind === 'heart') { const q = s * 1.25; c.beginPath(); c.moveTo(0, q * 0.95); c.bezierCurveTo(-q * 1.5, -q * 0.1, -q * 0.75, -q * 1.15, 0, -q * 0.4); c.bezierCurveTo(q * 0.75, -q * 1.15, q * 1.5, -q * 0.1, 0, q * 0.95) }
      else if (kind === 'spark') { const q = s * 0.62; c.globalAlpha = 0.35 + 0.65 * Math.abs(k); c.beginPath(); c.moveTo(0, -q); c.lineTo(q * 0.6, 0); c.lineTo(0, q); c.lineTo(-q * 0.6, 0) }
      else { c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(-s * 1.1, s * 0.3, -s * 0.9, -s, -s * 0.15, -s * 0.85); c.quadraticCurveTo(0, -s * 0.6, s * 0.2, -s * 0.9); c.bezierCurveTo(s, -s * 0.9, s * 1.05, s * 0.3, 0, s); }
      c.fill(); c.restore()
    }
    c.globalAlpha = 1
  }
}
