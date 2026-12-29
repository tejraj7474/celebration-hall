import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Dialog, ToggleGroup } from 'radix-ui'
import { ChevronLeftIcon, ChevronRightIcon, Cross2Icon } from '@radix-ui/react-icons'
import { GALLERY } from '../data/gallery'
import { OCCASIONS } from '../data/occasions'

const FILTERS = [{ id: 'all', name: 'All' }, ...OCCASIONS]
const spring = { type: 'spring', stiffness: 210, damping: 27 }

function useColumns() {
  const read = () => (matchMedia('(min-width:900px)').matches ? 4 : 2)
  const [n, set] = useState(read)
  useEffect(() => { const on = () => set(read()); addEventListener('resize', on); return () => removeEventListener('resize', on) }, [])
  return n
}

export default function Gallery({ filter, onFilter }) {
  const [open, setOpen] = useState(null)
  const [way, setWay] = useState(1)
  const cols = useColumns()
  const list = GALLERY.filter((g) => filter === 'all' || g.occasion === filter)
  const move = (n) => { setWay(n); setOpen((i) => (i + n + list.length) % list.length) }
  const nameOf = (id) => OCCASIONS.find((o) => o.id === id).name
  const pair = list.length < 4 && cols === 4

  return (
    <section id="gallery" className="band bg-ivory">
      <div className="inner">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <h2>How we dress the hall</h2>
            <p className="mt-3">Sample pictures. Replace them with photos of your own events.</p>
          </div>
          <ToggleGroup.Root type="single" value={filter} onValueChange={(v) => v && onFilter(v)} aria-label="Show pictures of" className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <ToggleGroup.Item key={f.id} value={f.id} className="relative min-h-11 rounded-full border border-carpet/35 px-4 text-base font-medium transition-colors hover:border-carpet data-[state=on]:text-ivory">
                {filter === f.id && <motion.span layoutId="filter" transition={spring} className="absolute -inset-px rounded-full bg-carpet" />}
                <span className="relative">{f.name}</span>
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
        </div>

        <motion.div layout className="mt-8 grid gap-3" style={{ gridTemplateColumns: `repeat(${pair ? 2 : cols}, minmax(0, 1fr))`, gridAutoFlow: 'dense', gridAutoRows: 'clamp(52px, 6vw, 78px)' }}>
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((g, i) => {
              const c = pair ? 2 : cols, tall = (i % c) + Math.floor(i / c)
              const span = list.length > 4 ? (tall % 2 ? 3 : 4) : pair ? 5 : 4
              return (
                <motion.button key={g.src} layout onClick={() => setOpen(i)} aria-label={`Open picture: ${g.name}`}
                  initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={spring}
                  style={{ gridRow: `span ${span}`, gridColumn: (i % c) + 1 }} className="group relative overflow-hidden rounded-2xl bg-blush text-left">
                  <img src={g.src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_42%] transition-transform duration-700 group-hover:scale-108" />
                  <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(#2b0c0b00,#2b0c0be0)] px-4 pt-12 pb-3 text-ivory transition-all duration-400 [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:opacity-0 group-hover:translate-y-0! group-hover:opacity-100! group-focus-visible:translate-y-0! group-focus-visible:opacity-100!">
                    <span className="block leading-tight font-bold">{g.name}</span><span className="block text-sm text-gold">{nameOf(g.occasion)}</span>
                  </span>
                </motion.button>
              )
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-30 bg-night/92 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade" />
          <Dialog.Content aria-describedby={undefined} onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1) }} className="fixed inset-0 z-40 grid grid-rows-[minmax(0,1fr)_auto] p-4 text-ivory outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade">
            <div className="relative overflow-hidden" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
              <AnimatePresence initial={false} custom={way}>
                {open !== null && list[open] && (
                  <motion.img key={list[open].src} src={list[open].src} alt={list[open].name} custom={way} variants={{ in: (w) => ({ x: w * 90 + 'vw', rotate: w * 6 }), on: { x: 0, rotate: 0 }, out: (w) => ({ x: w * -90 + 'vw', rotate: w * -6 }) }} initial="in" animate="on" exit="out" transition={{ type: 'spring', stiffness: 180, damping: 25 }}
                    className="absolute inset-0 m-auto max-h-full max-w-full rounded-2xl object-contain" />
                )}
              </AnimatePresence>
            </div>
            <div className="mx-auto mt-3 flex w-full max-w-[560px] items-center justify-between gap-4">
              <button onClick={() => move(-1)} aria-label="Previous picture" className="grid size-12 place-items-center rounded-full border border-ivory/40 hover:bg-ivory/15"><ChevronLeftIcon className="size-6" /></button>
              <div className="text-center"><Dialog.Title className="text-2xl">{open !== null && list[open]?.name}</Dialog.Title><div className="text-gold">{open !== null && list[open] && `${nameOf(list[open].occasion)}, ${open + 1} of ${list.length}`}</div></div>
              <button onClick={() => move(1)} aria-label="Next picture" className="grid size-12 place-items-center rounded-full border border-ivory/40 hover:bg-ivory/15"><ChevronRightIcon className="size-6" /></button>
            </div>
            <Dialog.Close aria-label="Close" className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-ivory text-ink transition-transform duration-300 ease-spring hover:rotate-90"><Cross2Icon className="size-5" /></Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}
