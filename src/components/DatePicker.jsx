import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Popover } from 'radix-ui'
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from '@radix-ui/react-icons'

const key = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const longDate = (s) => parse(s).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })

export default function DatePicker({ id, value, onChange, className }) {
  const today = new Date()
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => { const d = value ? parse(value) : today; return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [way, setWay] = useState(1)
  const go = (n) => { setWay(n); setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1)) }
  const first = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
  const blanks = (month.getDay() + 6) % 7 // weeks start on Monday
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger id={id} type="button" className={`${className} flex items-center justify-between text-left`}>{value ? longDate(value) : 'Choose a date'}<CalendarIcon className="size-5" /></Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={8} collisionPadding={12} className="z-30 w-[332px] max-w-[calc(100vw-24px)] origin-(--radix-popover-content-transform-origin) overflow-hidden rounded-3xl bg-ivory p-4 text-ink shadow-[0_16px_50px_#0008] outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop">
          <div className="flex items-center justify-between">
            <button type="button" aria-label="Previous month" disabled={first} onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full hover:bg-blush disabled:opacity-30"><ChevronLeftIcon className="size-5" /></button>
            <div aria-live="polite" className="font-show text-xl">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</div>
            <button type="button" aria-label="Next month" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full hover:bg-blush"><ChevronRightIcon className="size-5" /></button>
          </div>
          <div className="mt-1 grid grid-cols-7 text-center text-sm font-bold text-[#8c4a41]">{['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d}>{d}</span>)}</div>
          <div className="relative mt-1 h-[264px]">
            <AnimatePresence initial={false} custom={way}>
              <motion.div key={key(month)} custom={way} variants={{ in: (w) => ({ x: w * 110 + '%' }), on: { x: 0 }, out: (w) => ({ x: w * -110 + '%' }) }} initial="in" animate="on" exit="out" transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="absolute inset-0 grid auto-rows-[44px] grid-cols-7">
                {Array.from({ length: days }, (_, i) => {
                  const d = new Date(month.getFullYear(), month.getMonth(), i + 1), k = key(d), on = k === value
                  return (
                    <button key={k} type="button" disabled={k < key(today)} aria-pressed={on} aria-label={longDate(k)} style={i ? undefined : { gridColumnStart: blanks + 1 }} onClick={() => { onChange(k); setTimeout(() => setOpen(false), 220) }}
                      className="relative grid place-items-center rounded-full font-medium not-disabled:hover:bg-blush disabled:opacity-30">
                      {on && <motion.span layoutId="day" className="absolute inset-0.5 rounded-full bg-carpet" transition={{ type: 'spring', stiffness: 500, damping: 26 }} />}
                      <span className={`relative ${on ? 'text-ivory' : ''}`}>{i + 1}</span>
                    </button>
                  )
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
