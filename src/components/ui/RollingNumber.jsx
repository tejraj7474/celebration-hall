import { motion } from 'motion/react'
import { rupees } from '../../data/hall'

// Each digit rolls to its new value, like a counter.
export default function RollingNumber({ value }) {
  const text = rupees(value)
  return (
    <span className="inline-flex leading-none">
      <span className="sr-only" aria-live="polite">{text}</span>
      {[...text].map((ch, i) => {
        const key = text.length - i // count from the right, so digits keep their place
        return /\d/.test(ch) ? (
          <span key={key} aria-hidden className="inline-block h-[1.1em] overflow-hidden">
            <motion.span className="flex flex-col" initial={false} animate={{ y: `${-ch * 10}%` }} transition={{ type: 'spring', stiffness: 170, damping: 24 }}>
              {[...'0123456789'].map((d) => <span key={d} className="h-[1.1em] text-center leading-[1.1]">{d}</span>)}
            </motion.span>
          </span>
        ) : <span key={key} aria-hidden className="leading-[1.1]">{ch}</span>
      })}
    </span>
  )
}
