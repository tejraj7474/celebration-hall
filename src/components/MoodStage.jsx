import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Popover, Slider, Switch, ToggleGroup, Tooltip } from 'radix-ui'
import { Cross2Icon, SunIcon } from '@radix-ui/react-icons'
import Button from './ui/Button'
import { SCENES } from '../data/scenes'
import { SETUPS } from '../data/hall'
import { clamp, smooth, useStage } from '../lib/useStage'

const CAKE = SCENES.findIndex((s) => s.id === 'cake')

// A working model of the hall: visitors control the lights, candles, balloons and confetti.
export default function MoodStage({ onPick }) {
  const [scene, setScene] = useState(0)
  const [lights, setLights] = useState(85)
  const [fairy, setFairy] = useState(true)
  const [candles, setCandles] = useState(true)
  const [spot, setSpot] = useState(null)
  const [wish, setWish] = useState('off') // off, lighting, lit, blowing, done
  const box = useRef(null), pins = useRef([]), timers = useRef([])

  const now = useRef({})
  now.current = { scene, lights, fairy, candles, spot, wish }
  const eased = useRef({ scene: 0, from: 0, mix: 1, hall: 0.85, fairy: 1, zoom: 0, focus: [0.5, 0.47], wind: 0, blow: 0, lit: SCENES.map((s) => s.flames.map(() => 1)), changed: 0, was: true, flick: 0, wasFairy: true })

  const { root, photo, air, stage } = useStage((s, { t, now: clock, dt, still, mouse }) => {
    const want = now.current, e = eased.current, info = SCENES[want.scene]
    const go = (from, to, speed) => (still ? to : from + (to - from) * (1 - Math.exp(-dt * speed)))
    if (e.scene !== want.scene) { e.from = e.scene; e.scene = want.scene; e.mix = still ? 1 : 0; e.zoom = still ? 0 : 0.3; e.focus = info.focus }
    e.mix = Math.min(1, e.mix + dt / 0.9)
    e.hall = go(e.hall, want.lights / 100, 3.2)
    if (want.fairy !== e.wasFairy) { e.wasFairy = want.fairy; e.flick = clock }
    const since = clock - e.flick, stutter = want.fairy && since < 0.55 && !still ? (Math.sin(since * 58) > 0.1 ? 0.75 : 0.1) : want.fairy ? 1 : 0
    e.fairy = go(e.fairy, stutter, since < 0.55 ? 40 : 9)
    e.wind = go(e.wind, want.wish === 'blowing' ? 1 : 0, want.wish === 'blowing' ? 9 : 3)
    const close = want.spot !== null ? 0.95 : want.wish === 'lit' || want.wish === 'blowing' ? 0.42 : 0
    e.zoom = go(e.zoom, close, 2.6)
    const aim = want.spot !== null ? info.spots[want.spot].at : info.focus
    e.focus = e.focus.map((f, i) => go(f, aim[i], 3.4))
    // candles light and go out one after another
    if (want.candles !== e.was) { e.was = want.candles; e.changed = clock }
    const layer = (i, alpha, zoom, focus) => {
      const k = 1.03 + zoom * 0.6
      const pan = focus.map((f) => clamp((0.5 - f) * Math.min(1, zoom * 1.3), -(1 - f) * (k - 1), f * (k - 1)))
      return { i, alpha, zoom, focus, pan, mouse, box: s.hall.cover(i, 0.5, SCENES[i].focus[1]), hall: e.hall, fairy: e.fairy, wind: e.wind, lit: e.lit[i] }
    }
    const top = layer(want.scene, still ? 1 : smooth(0, 1, e.mix), e.zoom, e.focus)
    const lit = e.lit[want.scene]
    lit.forEach((v, i) => {
      const due = clock - e.changed > i * 0.1
      const next = due ? (want.candles ? 1 : 0) : v
      if (v > 0.5 && next === 0 && !still) s.air.smoke(...s.hall.project(top, info.flames[i]))
      lit[i] = next === 0 ? 0 : Math.min(1, go(v, next, 7))
    })
    s.hall.draw(e.mix < 1 ? [layer(e.from, 1, 0, SCENES[e.from].focus), top] : [top], t)
    if (!still) s.air.draw(t, dt, { tint: want.scene, wind: e.wind })
    pins.current.forEach((el, i) => {
      if (!el || !info.spots[i]) return
      const [x, y] = s.hall.project(top, info.spots[i].at)
      el.style.transform = `translate(${x}px,${y}px)`
      el.style.visibility = x < 8 || y < 8 || x > s.hall.w - 8 || y > s.hall.h - 8 ? 'hidden' : 'visible'
    })
  }, { petals: 10, dust: 18, maxDpr: 1.75 })

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setWish('off') }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const change = (i) => { stop(); setSpot(null); setScene(i); if (wish !== 'off') { setLights(85); setCandles(true) } }
  const cakeTime = () => {
    stop(); setSpot(null); setScene(CAKE); setCandles(false); setLights(10); setWish('lighting')
    box.current.scrollIntoView({ block: 'center' })
    later(() => setCandles(true), 1300)
    later(() => setWish('lit'), 2700)
  }
  const blow = () => {
    setWish('blowing')
    later(() => setCandles(false), 350)
    later(() => { setWish('done'); setLights(92); stage.current.air.throwConfetti(); stage.current.air.releaseBalloons(12) }, 2100)
    later(() => stage.current.air.throwConfetti(100), 2900)
    later(() => { setWish('off'); setCandles(true) }, 7200)
  }

  const setup = SETUPS[scene], hasCandles = SCENES[scene].flames.length > 0, busy = wish !== 'off'
  return (
    <section ref={root} id="mood" className="band bg-night text-ivory">
      <div className="inner grid items-start gap-[clamp(24px,4vw,56px)] min-[860px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div ref={box} className="relative h-[min(82svh,760px)] overflow-hidden rounded-[28px] bg-night-2 max-[859px]:order-2 max-[859px]:h-[min(64svh,600px)]">
          <img src={SCENES[scene].photo} alt={SCENES[scene].alt} className="absolute inset-0 size-full object-cover" />
          <canvas ref={photo} aria-hidden className="absolute inset-0 size-full opacity-0 transition-opacity duration-500 data-[ready=true]:opacity-100" />
          <canvas ref={air} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
          {SCENES[scene].spots.map((p, i) => (
            <div key={SCENES[scene].id + i} ref={(el) => { pins.current[i] = el }} className="absolute top-0 left-0 size-0">
              <Popover.Root open={spot === i} onOpenChange={(open) => setSpot(open ? i : null)}>
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <Popover.Trigger aria-label={`Look closer: ${p.name}`} className={`group absolute -top-[22px] -left-[22px] grid size-11 place-items-center rounded-full transition-opacity duration-300 ${busy ? 'pointer-events-none opacity-0' : ''}`}>
                      <span className="absolute inset-1 animate-halo rounded-full bg-ivory/70" style={{ animationDelay: `${i * 0.5}s` }} />
                      <span className="relative size-4 rounded-full border-[3px] border-ivory bg-carpet shadow-[0_1px_8px_#0009] transition-transform duration-300 ease-spring group-hover:scale-140 group-data-[state=open]:scale-140" />
                    </Popover.Trigger>
                  </Tooltip.Trigger>
                  <Tooltip.Portal><Tooltip.Content sideOffset={4} className="z-10 rounded-full bg-ivory px-3.5 py-1.5 text-sm font-medium text-ink data-[state=delayed-open]:animate-pop">{p.name}</Tooltip.Content></Tooltip.Portal>
                </Tooltip.Root>
                <Popover.Portal>
                  <Popover.Content side="bottom" sideOffset={14} collisionPadding={16} collisionBoundary={box.current} updatePositionStrategy="always" className="z-10 w-64 origin-(--radix-popover-content-transform-origin) rounded-2xl bg-ivory p-4 text-ink shadow-[0_16px_50px_#0009] outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop">
                    <h3 className="pr-9 text-xl">{p.name}</h3>
                    <p className="mt-1.5 text-base leading-normal">{p.text}</p>
                    <Popover.Close aria-label="Step back" className="absolute top-1 right-1 grid size-11 place-items-center rounded-full hover:bg-blush"><Cross2Icon /></Popover.Close>
                    <Popover.Arrow className="fill-ivory" width={16} height={8} />
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>
            </div>
          ))}
          <AnimatePresence>
            {(wish === 'lit' || wish === 'done') && (
              <motion.div key={wish} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ type: 'spring', stiffness: 140, damping: 18 }} className="absolute inset-x-0 bottom-0 grid justify-items-center gap-4 bg-[linear-gradient(#2b0c0b00,#2b0c0bd9_55%)] px-4 pt-24 pb-8 text-center">
                <p role="status" className="font-show text-[clamp(38px,5vw,60px)] leading-none [text-shadow:0_2px_24px_#2b0c0b]">{wish === 'lit' ? 'Make a wish' : 'Happy birthday!'}</p>
                {wish === 'lit' && <Button onClick={blow}>Blow out the candles</Button>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="grid gap-7 max-[859px]:contents">
          <div className="max-[859px]:order-1">
            <h2>Set the mood yourself</h2>
            <p className="mt-3.5 max-w-[46ch]">Dim the hall, switch the lights and tap the dots in the photo to walk closer. Then press cake time.</p>
          </div>
          <div className="grid gap-6 max-[859px]:order-3">
            <ToggleGroup.Root type="single" value={String(scene)} onValueChange={(v) => v && change(Number(v))} aria-label="Setup" className="grid grid-cols-4 gap-2.5">
              {SCENES.map((s, i) => (
                <ToggleGroup.Item key={s.id} value={String(i)} className="group relative flex flex-col rounded-2xl p-1.5 text-left text-sm leading-tight font-medium">
                  {scene === i && <motion.span layoutId="setup" className="absolute inset-0 rounded-2xl bg-ivory/18 ring-2 ring-gold" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                  <span className="relative block w-full overflow-hidden rounded-xl"><img src={s.photo} alt="" loading="lazy" className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-110" /></span>
                  <span className="relative mt-1.5 block px-0.5">{SETUPS[i].name}</span>
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>

            <div className="grid gap-1 rounded-2xl bg-night-2 px-5 py-3">
              <div className="flex min-h-13 items-center gap-4">
                <span id="hl" className="w-24 shrink-0 font-medium">Hall lights</span>
                <Slider.Root value={[lights]} onValueChange={([v]) => setLights(v)} max={100} className="relative flex h-11 grow touch-none items-center select-none">
                  <Slider.Track className="relative h-2 grow rounded-full bg-ivory/22"><Slider.Range className="absolute h-full rounded-full bg-gold" /></Slider.Track>
                  <Slider.Thumb aria-labelledby="hl" className="grid size-8 place-items-center rounded-full bg-ivory text-carpet shadow-[0_2px_10px_#0008] transition-transform duration-300 ease-spring hover:scale-115 active:scale-95"><SunIcon className="size-4.5" style={{ transform: `rotate(${lights * 1.8}deg) scale(${0.75 + lights / 300})` }} /></Slider.Thumb>
                </Slider.Root>
              </div>
              <Row name="Fairy lights and neon" on={fairy} set={setFairy} />
              <Row name="Candles" note={hasCandles ? null : 'None in this setup'} on={hasCandles && candles} set={setCandles} disabled={!hasCandles || busy} />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button onClick={cakeTime} disabled={busy}>Cake time</Button>
              <Button look="line" onClick={() => stage.current.air.releaseBalloons()}>Balloons</Button>
              <Button look="line" onClick={() => stage.current.air.throwConfetti()}>Confetti</Button>
            </div>
            <button onClick={() => onPick(setup.id, setup.name)} className="group justify-self-start py-2 text-left font-bold text-gold">Use the {setup.name.toLowerCase()} in my plan <span className="inline-block transition-transform duration-300 ease-spring group-hover:translate-x-1.5">→</span></button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Row({ name, note, on, set, disabled }) {
  return (
    <label className={`flex min-h-13 items-center justify-between gap-4 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      <span className="font-medium">{name}{note && <span className="block text-sm font-normal opacity-80">{note}</span>}</span>
      <Switch.Root checked={on} onCheckedChange={set} disabled={disabled} className="h-8 w-14 shrink-0 rounded-full bg-ivory/22 p-1 transition-colors duration-300 data-[disabled]:opacity-50 data-[state=checked]:bg-gold">
        <Switch.Thumb className="block size-6 rounded-full bg-ivory shadow-[0_1px_5px_#0007] transition-transform duration-400 ease-spring data-[state=checked]:translate-x-6" />
      </Switch.Root>
    </label>
  )
}
