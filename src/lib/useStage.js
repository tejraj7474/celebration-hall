import { useEffect, useRef } from 'react'
import { HallRenderer } from './hallRenderer'
import { Air } from './air'

export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }

// Runs `frame` on every animation frame while the element is on screen.
export function useStage(frame, options = {}) {
  const root = useRef(null), photo = useRef(null), air = useRef(null), stage = useRef(null)
  const latest = useRef(frame)
  useEffect(() => { latest.current = frame })
  useEffect(() => {
    const s = { hall: new HallRenderer(photo.current, options), air: new Air(air.current, options), mouse: [0, 0], aim: [0, 0], start: 0 }
    stage.current = s
    const load = () => s.hall.load().then((ok) => { if (ok) s.start = performance.now() / 1000; else s.failed = true }).catch((e) => { s.failed = true; console.error(e) })
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load() } }, { rootMargin: '120% 0px' }); near.observe(root.current)
    const sizes = new ResizeObserver(() => { s.hall.resize(); s.air.resize() }); sizes.observe(photo.current)
    let visible = true
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); seen.observe(root.current)
    const move = (e) => { if (e.pointerType === 'mouse') s.aim = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1] }
    addEventListener('pointermove', move)
    let id, last = performance.now()
    const loop = (now) => {
      id = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!visible) return
      const still = calm(), t = now / 1000
      s.mouse = s.mouse.map((m, i) => m + (s.aim[i] - m) * Math.min(1, dt * 2.5))
      const mouse = still ? [0, 0] : [s.mouse[0] + Math.sin(t * 0.23) * 0.5, s.mouse[1] * 0.6 + Math.cos(t * 0.19) * 0.3]
      latest.current(s, { t: still ? 1 : t, now: t, dt, still, mouse })
    }
    id = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(id); sizes.disconnect(); seen.disconnect(); near.disconnect(); removeEventListener('pointermove', move); s.hall.destroy() }
  }, [])
  return { root, photo, air, stage }
}
