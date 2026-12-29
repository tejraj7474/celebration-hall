import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EVENING } from '../data/hall'
import { calm, clamp, smooth, useStage } from '../lib/useStage'

const N = EVENING.length, BULBS = 60
const CAKE = EVENING.findIndex((s) => s.flames?.length > 6)
// sky from dusk to night: top and bottom colour for each step
const SKY = [[[92, 24, 34], [214, 96, 62]], [[74, 18, 34], [178, 62, 58]], [[46, 12, 28], [120, 34, 50]], [[30, 9, 24], [84, 24, 44]], [[14, 6, 18], [52, 16, 36]]]
const AIR = [{ kind: 'petal', colors: ['#fffaf0', '#e3cfae'] }, { kind: 'petal', colors: ['#f8d3c8', '#c98a80'] }, { kind: 'petal', colors: ['#f7b9c4', '#c4667d'] }, { kind: 'spark', colors: ['#fff0c4', '#d9a544'] }, { kind: 'spark', colors: ['#fff0c4', '#d9a544'] }]
const blend = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`
const clock = (min) => [Math.floor(min / 60), Math.floor(min % 60)]
const bulbs = Array.from({ length: BULBS }, (_, i) => { const a = (i / BULBS) * Math.PI * 2; return [200 + Math.sin(a) * 186, 200 - Math.cos(a) * 186] })
const stars = Array.from({ length: 70 }, (_, i) => [((i * 0.754877) % 1) * 100, ((i * 0.56984) % 1) * 66, 1 + ((i * 7) % 3) * 0.6, (i * 0.37) % 4])

// Scrolling turns the clock. Its hand wipes one part of the evening into the next.
export default function Evening() {
  const [step, setStep] = useState(0)
  const shown = useRef(0), place = useRef(null), ring = useRef([]), hour = useRef(null), sky = useRef(null), night = useRef(null), digits = useRef([]), bars = useRef([]), frame = useRef(null), glow = useRef(null)
  const show = useRef({ lit: [], wasLit: false, changed: 0, party: false, gifts: false, games: false })

  const { root, photo, air } = useStage((s, { t, now, dt, still, mouse }) => {
    const r = root.current.getBoundingClientRect(), target = clamp(-r.top / (r.height - innerHeight)) * (N - 0.001)
    const before = place.current ?? target, at = (place.current = still ? target : before + (target - before) * (1 - Math.exp(-dt * 6)))
    const i = Math.min(N - 1, Math.floor(at)), local = at - i, turn = i < N - 1 ? smooth(0.6, 1, local) : 0
    const from = EVENING[i].time, to = EVENING[Math.min(N - 1, i + 1)].time, time = from + (to - from) * turn
    const near = turn > 0.5 ? i + 1 : i
    if (near !== shown.current) { shown.current = near; setStep(near) }

    // sky, big time, ring of bulbs, hour marker
    const a = SKY[i], b = SKY[Math.min(N - 1, i + 1)]
    sky.current.style.background = `linear-gradient(${blend(a[0], b[0], turn)}, ${blend(a[1], b[1], turn)})`
    night.current.style.opacity = clamp((time - 385) / 120)
    const [h, m] = clock(time), text = [h, Math.floor(m / 10), m % 10]
    digits.current.forEach((el, k) => { el.style.transform = `translateY(${-text[k] * 10}%)` })
    const head = (time / 60) % 1
    ring.current.forEach((el, k) => {
      const behind = (head - k / BULBS + 1) % 1, tail = Math.exp(-behind * 7) * (0.35 + 0.65 * Math.min(1, turn * (1 - turn) * 8 + 0.25)), on = behind < 1 / BULBS || behind > 1 - 0.4 / BULBS
      const v = on ? 1 : clamp(0.2 + tail + (still ? 0 : 0.1 * Math.sin(t * 2 + k * 1.7)))
      el.style.opacity = v; el.setAttribute('r', on ? 6.4 : 3 + tail * 1.6)
    })
    hour.current.style.transform = `rotate(${(time / 720) * 360}deg)`
    glow.current.style.transform = `rotate(${head * 360}deg)`
    bars.current.forEach((el, k) => { el.style.transform = `scaleX(${clamp(at - k)})` })

    // cake: lights go down, candles are lit one by one, then blown out
    const e = show.current, cakeAt = at - CAKE, dim = smooth(0.02, 0.2, cakeAt) * (1 - smooth(0.52, 0.62, cakeAt)), lit = cakeAt > 0.1 && cakeAt < 0.5
    if (lit !== e.wasLit) { e.wasLit = lit; e.changed = now }
    const flames = EVENING[CAKE].flames
    flames.forEach((_, k) => { const v = e.lit[k] ?? 0, due = now - e.changed > k * 0.08; e.lit[k] = still ? (lit ? 1 : 0) : due ? v + ((lit ? 1 : 0) - v) * Math.min(1, dt * 8) : v })
    const layer = (n, wipe) => ({
      i: n, wipe, mouse, focus: EVENING[n].focus, box: s.hall.cover(n, 0.5, EVENING[n].focus[1]), zoom: still ? 0 : 0.08 + clamp((at - n + 0.4) / 1.4) * 0.55,
      hall: n === CAKE ? 1 - 0.86 * dim : 1, lit: n === CAKE ? e.lit : undefined,
    })
    const layers = [layer(i)]
    if (turn > 0 && turn < 1) { // the new picture opens with the hand, and closes the circle behind it
      const sweep = (to - from) / 60, cw = Math.min(1, sweep * turn), rest = Math.max(0, 1 - sweep)
      layers.push(layer(i + 1, [(from / 60) % 1, cw, rest * turn]))
    }
    s.hall.draw(layers, t)

    if (still) return
    // the party leaves the clock: balloons, confetti and smoke cross the whole section
    const box = frame.current.getBoundingClientRect()
    const games = at > 1.0 && at < 1.7, blown = cakeAt > 0.54 && cakeAt < 0.9, gifts = at > N - 0.82
    if (games && !e.games) s.air.releaseBalloons(16)
    if (gifts && !e.gifts) { s.air.throwConfetti(150); s.air.releaseBalloons(8) }
    if (blown && !e.party) {
      const top = { ...layer(CAKE) }
      flames.slice(0, 6).forEach((f) => { const [x, y] = s.hall.project(top, f); s.air.smoke(box.left + x, box.top - r.top - Math.max(0, -r.top) + y - Math.max(0, r.top)) })
      s.air.throwConfetti(170)
    }
    e.games = games; e.gifts = gifts; e.party = blown
    s.air.draw(t, dt, { ...AIR[near], push: (at - before) * 40 })
  }, { petals: 16, dust: 30, scenes: EVENING, maxDpr: 1.75 })

  const go = (n) => {
    const r = root.current.getBoundingClientRect()
    scrollTo({ top: scrollY + r.top + ((n + 0.3) / (N - 0.001)) * (r.height - innerHeight), behavior: calm() ? 'instant' : 'smooth' })
  }
  const now = EVENING[step]

  return (
    <section ref={root} id="evening" className="h-[560vh] bg-night text-ivory">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div ref={sky} aria-hidden className="absolute inset-0 bg-[linear-gradient(#5c1822,#d6603e)]" />
        <div ref={night} aria-hidden className="absolute inset-0 opacity-0">
          {stars.map(([x, y, s, d], k) => <i key={k} className="absolute animate-twinkle rounded-full bg-ivory" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${-d}s` }} />)}
        </div>
        <Festoon />

        <div className="absolute inset-x-0 top-[72px] bottom-[84px] mx-auto grid w-[min(1180px,calc(100vw-max(10vw,32px)))] items-center gap-x-[clamp(24px,5vw,72px)] [@media(min-aspect-ratio:1/1)]:grid-cols-[minmax(0,1fr)_auto] [@media(max-aspect-ratio:1/1)]:grid-rows-[auto_1fr] [@media(max-aspect-ratio:1/1)]:justify-items-center [@media(max-aspect-ratio:1/1)]:gap-y-4">
          <div className="relative z-10 [@media(max-aspect-ratio:1/1)]:order-2 [@media(max-aspect-ratio:1/1)]:w-full [@media(max-aspect-ratio:1/1)]:self-start">
            <h2 className="text-[clamp(26px,min(3.2vw,6svh),42px)]!">How a 6 pm party runs</h2>
            <div aria-hidden className="mt-[1.5svh] flex items-end font-show leading-none text-gold text-[clamp(72px,min(11vw,23svh),168px)] [@media(max-aspect-ratio:1/1)]:text-[clamp(60px,10svh,92px)]">
              {[0, 1, 2].map((k) => (
                <span key={k} className="flex items-end">
                  {k === 1 && <span className="leading-[1.1]">:</span>}
                  <span className="inline-block h-[1.1em] overflow-hidden"><span ref={(el) => { if (el) digits.current[k] = el }} className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(.3,1.3,.5,1)]">{[...'0123456789'].map((d) => <span key={d} className="h-[1.1em] text-center leading-[1.1]">{d}</span>)}</span></span>
                </span>
              ))}
              <span className="mb-[1.25em] ml-[.18em] font-sans text-[.2em] font-bold text-ivory">pm</span>
            </div>
            <div className="relative min-h-[7.6em]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} exit={{ opacity: 0, y: -18, transition: { duration: 0.16 } }}>
                  <h3 aria-label={now.title} className="flex flex-wrap overflow-hidden pt-1 text-[clamp(28px,min(3.4vw,6.5svh),46px)] leading-[1.2]">
                    {[...now.title].map((c, k) => <motion.span key={k} aria-hidden className="inline-block whitespace-pre" initial={{ y: '110%', rotate: 12 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: k * 0.028, type: 'spring', stiffness: 260, damping: 18 }}>{c}</motion.span>)}
                  </h3>
                  <motion.p initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.18, duration: 0.4 }} className="mt-2 max-w-[34ch] text-lg">{now.text}</motion.p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="relative aspect-square w-[min(47vw,calc(100svh-176px),600px)] [@media(max-aspect-ratio:1/1)]:order-1 [@media(max-aspect-ratio:1/1)]:w-[min(88vw,47svh)]">
            <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_210deg,#7a4a12,#ffe7ae,#b5772a,#fff0c6,#8a5518,#f6cf80,#6d3f0e,#ffe2a0,#7a4a12)] shadow-[0_30px_80px_#0009,0_0_90px_#ffb45a40]" />
            <div className="absolute inset-[1.4%] rounded-full bg-[radial-gradient(circle,#2b0c0b_60%,#4d1512_100%)] shadow-[inset_0_0_22px_#000b]" />
            <div ref={frame} className="absolute inset-[10.5%] overflow-hidden rounded-full bg-night shadow-[0_0_0_3px_#e8b962,0_0_34px_#ffb45a66]">
              <img src={now.photo} alt={`${now.title} in the hall`} className="absolute inset-0 size-full object-cover" />
              <canvas ref={photo} aria-hidden className="absolute inset-0 size-full opacity-0 transition-opacity duration-500 data-[ready=true]:opacity-100" />
              <div className="absolute inset-0 rounded-full shadow-[inset_0_0_44px_#000a]" />
            </div>
            <div ref={glow} aria-hidden className="absolute inset-0"><span className="absolute top-[-3%] left-1/2 size-[20%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#ffd98c_0,#ffb45a66_30%,#ffb45a00_70%)]" /></div>
            <svg viewBox="0 0 400 400" aria-hidden className="absolute inset-0 size-full">
              {bulbs.map(([x, y], k) => <circle key={k} ref={(el) => { if (el) ring.current[k] = el }} cx={x} cy={y} r="3" fill="#ffe9b8" />)}
              <g ref={hour} style={{ transformOrigin: '200px 200px' }}><path d="M200 60 l-10 -19 h20 z" fill="#f4c873" stroke="#6d3f0e" strokeWidth="1.2" /></g>
            </svg>
          </div>
        </div>

        <canvas ref={air} aria-hidden className="pointer-events-none absolute inset-0 z-[5] size-full" />

        <nav aria-label="Party timeline" className="absolute z-10 inset-x-0 bottom-3 mx-auto flex w-[min(1180px,calc(100vw-max(10vw,32px)))] gap-[clamp(6px,1.2vw,16px)]">
          {EVENING.map((e, n) => (
            <button key={e.title} onClick={() => go(n)} aria-current={step === n ? 'step' : undefined} className="group flex-1 pt-3 pb-1 text-left">
              <span className="block h-1 overflow-hidden rounded bg-ivory/30"><span ref={(el) => { if (el) bars.current[n] = el }} style={{ transform: 'scaleX(0)' }} className="block h-full origin-left bg-gold" /></span>
              <span className="mt-1.5 block font-bold group-hover:text-gold group-aria-[current]:text-gold">{clock(e.time)[0]}:{String(clock(e.time)[1]).padStart(2, '0')}<span className="sr-only"> pm, {e.title}. {e.text}</span><span aria-hidden className="ml-2 hidden font-medium text-ivory lg:inline">{e.title}</span></span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  )
}

// Two strings of party bulbs across the top.
function Festoon() {
  const rows = [[-30, 96, 16], [-6, 66, 13]]
  return (
    <svg viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden className="absolute inset-x-0 top-[78px] h-[clamp(70px,15svh,130px)] w-full overflow-visible">
      {rows.map(([y, sag, n], r) => <g key={r}><path d={`M-20 ${y} Q600 ${y + sag * 2} 1220 ${y}`} fill="none" stroke="#1c0807" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        {Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; return <ellipse key={i} cx={-20 + 1240 * u} cy={y + 4 * sag * u * (1 - u) + 5} rx="5" ry="6.5" fill="#ffd98c" className="animate-twinkle" style={{ animationDelay: `${-(i * 0.7 + r)}s`, filter: 'drop-shadow(0 0 7px #ffb45a)' }} /> })}</g>)}
    </svg>
  )
}
