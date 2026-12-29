import { useEffect, useRef, useState } from 'react'
import { Label, ToggleGroup } from 'radix-ui'
import Button from './ui/Button'
import { OCCASIONS } from '../data/occasions'
import { FrontStage, splitName } from '../lib/frontStage'
import { clamp, smooth, useStage } from '../lib/useStage'

const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const LAST = OCCASIONS.length - 1

// Curtain speed in seconds. Bigger numbers are slower.
const CURTAIN = { close: 1.8, hold: 0.4, open: 2.8 }

// The pinned opening. Scrolling, or the bar below, chooses the occasion.
// The curtains then close, the picture changes behind them, and they open again, always at the same calm speed.
export default function WalkThrough({ star, onStar, onPick, onPhotos }) {
  const chapters = useRef([]), bars = useRef([]), place = useRef(null), curtain = useRef(null), front = useRef(null), strip = useRef(null)
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(0)
  const name = useRef(star); name.current = star
  const chosen = useRef(0)
  const show = useRef({ i: 0, open: 1, held: 0, opening: false, velvet: OCCASIONS[0].velvet, foil: OCCASIONS[0].foil })

  const { root, photo, air } = useStage((s, { t, now, dt, still, mouse }) => {
    if (s.failed && !failed) setFailed(true)
    const r = root.current.getBoundingClientRect(), { w: W, h: H } = s.hall, wide = W / H > 1, since = s.start ? now - s.start : 0
    const target = clamp(-r.top / (r.height - innerHeight)) * (LAST + 0.999), before = place.current ?? target
    const at = (place.current = still ? target : before + (target - before) * (1 - Math.exp(-dt * 7)))
    const wanted = Math.min(LAST, Math.floor(at))
    if (wanted !== chosen.current) { chosen.current = wanted; setActive(wanted) }

    // close, wait, change the picture, open. A curtain that has started to open always finishes opening.
    const c = show.current, sec = Math.min(0.15, now - (c.last ?? now)) // real time, so slow computers keep the same speed
    c.last = now
    if (still) Object.assign(c, { i: wanted, open: 1, held: 0, opening: false })
    else if (wanted !== c.i && !c.opening) {
      c.open = Math.max(0, c.open - sec / CURTAIN.close)
      if (c.open === 0 && (c.held += sec) > CURTAIN.hold) Object.assign(c, { i: wanted, held: 0, opening: true })
    } else {
      c.held = 0
      c.open = Math.min(1, c.open + sec / CURTAIN.open)
      if (c.open === 1) c.opening = false
    }
    const i = c.i, here = OCCASIONS[i], local = clamp(at - i), colour = OCCASIONS[c.open === 0 ? wanted : i], k = still ? 1 : 1 - Math.exp(-dt * 7)
    c.velvet = mix(c.velvet, colour.velvet, k); c.foil = mix(c.foil, here.foil, k)

    const a = s.hall.aspect(i), w = wide ? Math.max(H * a, W * 0.58) : Math.max(W, H * a), h = w / a
    const intro = clamp((since - 0.35) / 2.9), first = i === 0
    const open = still ? 1 : Math.min(intro, c.open)
    s.hall.draw([{
      i, mouse, focus: here.focus, zoom: still ? 0 : Math.max(0, local) * 0.36,
      box: [(wide ? W - w : (W - w) / 2) / W, (wide ? (H - h) * here.focus[1] : Math.min(0, (H - h) * 0.3) - H * 0.1) / H, w / W, h / H],
      hall: still ? 1 : (first ? 0.35 + 0.65 * smooth(0.9, 2.6, since) : 1) * (0.45 + 0.55 * smooth(0.1, 0.8, c.open)), fairy: still || !first ? 1 : smooth(1.1, 2.8, since),
    }], t)

    const f = front.current
    if (f?.ok) {
      const top = wide ? 80 : 78, bottom = wide ? chapters.current[i].offsetTop - 16 : top + H * 0.17
      const typed = splitName(name.current)
      if (since > 1.5 || still) f.spell(first && typed.length ? [typed] : here.rows.map((x) => [...x]), wide ? [W * 0.05, top, W * 0.415, bottom - top] : [W * 0.08, top, W * 0.84, bottom - top])
      f.gust = Math.max(f.gust, open < 1 && since ? 0.45 : 0)
      f.draw(t, dt, {
        open, still, shade: wide ? 0.5 : 0.12, bulbs: wide ? smooth(0.6, 1, intro) : 0,
        left: wide ? [0.6, 0.405, 0.405, 1.05] : [0.27, 0.02, 0.02, 0.64], right: wide ? [0.1, 0, 0, 1.05] : [0.27, 0.02, 0.02, 0.64],
        tint: c.velvet, metal: c.foil, light: 1,
      })
    }
    if (!still) s.air.draw(t, dt, { kind: here.air, colors: here.colors, push: Math.abs(at - before) > 0.5 ? 0 : (at - before) * 60 })
    chapters.current.forEach((el, n) => {
      const l = at - n, o = n === i ? smooth(0.4, 0.85, c.open) : 0
      el.style.opacity = o; el.style.visibility = o < 0.02 ? 'hidden' : 'visible'
      el.style.transform = `translateY(${still ? 0 : (1 - o) * (c.opening ? 26 : -26)}px)`
      bars.current[n].style.transform = `scaleX(${clamp(l * (n < LAST ? 1 : 1.02))})`
    })
  }, { petals: 16, dust: 26, scenes: OCCASIONS })

  useEffect(() => {
    const f = (front.current = new FrontStage(curtain.current))
    f.load()
    const sizes = new ResizeObserver(() => f.resize()); sizes.observe(curtain.current)
    let last = null
    const move = (e) => {
      const r = curtain.current.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, p = f.pointer
      if (last) { const dt = Math.max(8, e.timeStamp - last.t) / 1000; p.vx = clamp((x - last.x) / dt, -1600, 1600); p.vy = clamp((y - last.y) / dt, -1600, 1600) }
      last = { x, y, t: e.timeStamp }
      if (e.pointerType === 'mouse') { p.x = x; p.y = y }
    }
    const down = (e) => { const r = curtain.current.getBoundingClientRect(); if (!e.target.closest('a,button,input,label')) f.tap(e.clientX - r.left, e.clientY - r.top) }
    const section = root.current
    addEventListener('pointermove', move); section.addEventListener('pointerdown', down)
    return () => { sizes.disconnect(); removeEventListener('pointermove', move); section.removeEventListener('pointerdown', down); f.destroy() }
  }, [root])

  // keep the active name in view on small screens
  useEffect(() => { const el = strip.current, b = el.children[active]; el.scrollTo({ left: b.offsetLeft - (el.clientWidth - b.clientWidth) / 2, behavior: 'smooth' }) }, [active])

  const go = (id) => {
    const to = OCCASIONS.findIndex((o) => o.id === id)
    if (to < 0) return
    const r = root.current.getBoundingClientRect()
    scrollTo({ top: scrollY + r.top + ((to + 0.3) / (LAST + 0.999)) * (r.height - innerHeight), behavior: 'instant' })
  }

  return (
    <section ref={root} id="top" aria-label="Our occasions" className="h-[860vh] bg-night text-ivory">
      <div className="velvet sticky top-0 h-svh overflow-hidden">
        {failed && <img src={OCCASIONS[active].photo} alt={OCCASIONS[active].alt} className="absolute inset-0 size-full object-cover opacity-60" />}
        <canvas ref={photo} role="img" aria-label={OCCASIONS[active].alt} className="absolute inset-0 size-full opacity-0 data-[ready=true]:opacity-100" />
        <canvas ref={curtain} aria-hidden className="absolute inset-0 size-full" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(46%_52%_at_20%_74%,#140505a6_0,#14050500_100%),linear-gradient(#1c0807cc,#1c080700_14%),linear-gradient(#1c080700_82%,#1c0807e6)] [@media(max-aspect-ratio:1/1)]:bg-[linear-gradient(#1c080799,#1c080700_14%_40%,#1c0807e0_62%,#1c0807f5)]" />
        <canvas ref={air} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
        {OCCASIONS.map(({ id, title, text, button }, n) => {
          const Title = n ? 'h2' : 'h1'
          return (
            <div key={id} ref={(el) => { if (el) chapters.current[n] = el }} style={n ? { opacity: 0, visibility: 'hidden' } : undefined}
              className="absolute bottom-[88px] left-[max(6vw,16px)] grid w-[min(37vw,520px)] justify-items-start gap-[clamp(9px,1.7svh,18px)] [@media(max-aspect-ratio:1/1)]:right-4 [@media(max-aspect-ratio:1/1)]:bottom-[92px] [@media(max-aspect-ratio:1/1)]:w-auto [@media(max-aspect-ratio:1/1)]:gap-3">
              <Title className="text-[clamp(32px,min(4vw,7.4svh),56px)]!">{title}</Title>
              <p className="max-w-[44ch] text-lg leading-normal">{text}</p>
              {n === 0 && (
                <div className="flex w-full max-w-[400px] items-center gap-3 rounded-full bg-ivory py-1.5 pr-1.5 pl-5 text-ink shadow-[0_10px_34px_#1c050580]">
                  <Label.Root htmlFor="star" className="shrink-0 font-bold">Birthday star</Label.Root>
                  <input id="star" value={star} maxLength={14} onChange={(e) => onStar(e.target.value)} placeholder="Type a name" autoComplete="off" spellCheck={false}
                    className="h-11 min-w-0 grow rounded-full bg-blush px-4 text-base placeholder:text-ink/75" />
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => onPick(id)}>{button ?? 'Check your date'}</Button>
                {n ? <Button look="line" onClick={() => onPhotos(id)}>Pictures</Button> : <Button asChild look="line"><a href="#mood">Try the lights</a></Button>}
              </div>
            </div>
          )
        })}
        <ToggleGroup.Root ref={strip} type="single" value={OCCASIONS[active].id} onValueChange={go} aria-label="Change the occasion"
          className="absolute inset-x-0 bottom-0 flex gap-2 overflow-x-auto px-[max(6vw,16px)] pb-3 [scrollbar-width:none]">
          {OCCASIONS.map((o, n) => (
            <ToggleGroup.Item key={o.id} value={o.id} className="group min-w-[104px] flex-1 pt-3 pb-1 text-left text-base font-medium whitespace-nowrap">
              <span className="block h-1 overflow-hidden rounded bg-ivory/30"><span ref={(el) => { if (el) bars.current[n] = el }} style={{ transform: 'scaleX(0)' }} className="block h-full origin-left bg-gold" /></span>
              <span className="mt-1.5 block transition-colors duration-300 group-hover:text-gold group-data-[state=on]:font-bold group-data-[state=on]:text-gold">{o.name}</span>
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>
    </section>
  )
}
