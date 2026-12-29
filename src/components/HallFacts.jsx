import { motion } from 'motion/react'
import { FACTS } from '../data/hall'

export default function HallFacts() {
  return (
    <section id="hall" className="band bg-carpet text-ivory">
      <div className="inner grid items-center gap-[clamp(28px,5vw,72px)] md:grid-cols-[5fr_7fr]">
        <div>
          <h2>One hall, only your party in it</h2>
          <p className="mt-4.5 max-w-[46ch]">We take one booking per slot, so the stage, the dining area and the parking are yours until the last guest leaves.</p>
          <p className="mt-4 text-sm opacity-85">Sample details. Replace with your hall's own.</p>
        </div>
        <dl className="grid gap-x-8 gap-y-8 min-[480px]:grid-cols-2">
          {FACTS.map(([icon, big, small], i) => (
            <motion.div key={big} initial="off" whileInView="on" whileHover="hover" viewport={{ once: true, amount: 0.6 }} className="grid grid-cols-[72px_1fr] items-start gap-x-4.5">
              <Icon name={icon} delay={i * 0.18} />
              <div>
                <dt className="font-show text-[clamp(25px,2.7vw,36px)] leading-[1.1] text-gold">{big}</dt>
                <dd className="mt-1 leading-snug">{small}</dd>
              </div>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  )
}

// Line icons that draw themselves in gold, then keep a small movement of their own.
function Icon({ name, delay }) {
  const draw = { off: { pathLength: 0, opacity: 0 }, on: { pathLength: 1, opacity: 1, transition: { pathLength: { delay, duration: 1.3, ease: 'easeInOut' }, opacity: { delay, duration: 0.05 } } } }
  const P = (d, key) => <motion.path key={key ?? d} d={d} variants={draw} />
  const loop = (seconds, ease = 'linear') => ({ repeat: Infinity, duration: seconds, ease, delay: delay + 1.4 })
  const art = {
    guests: <>
      {P('M24 21a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11M13.5 37v-3.5a8 8 0 0 1 8-8h5a8 8 0 0 1 8 8V37')}
      <motion.g animate={{ y: [0, -1.6, 0] }} transition={loop(2.6, 'easeInOut')}>{P('M11 23a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3.5 35v-2.5a6 6 0 0 1 6-6h1')}</motion.g>
      <motion.g animate={{ y: [0, -1.6, 0] }} transition={{ ...loop(2.6, 'easeInOut'), delay: delay + 2.3 }}>{P('M37 23a4 4 0 1 0 0-8 4 4 0 0 0 0 8M44.5 35v-2.5a6 6 0 0 0-6-6h-1')}</motion.g>
    </>,
    clock: <>
      {P('M24 41a17 17 0 1 0 0-34 17 17 0 0 0 0 34M24 10.5v2M24 35.5v2M37.5 24h-2M12.5 24h-2')}
      <g className="turn" style={{ animationDuration: '6s' }}>{P('M24 24V14.5')}</g>
      <g className="turn" style={{ animationDuration: '48s' }}>{P('M24 24h6.5')}</g>
    </>,
    car: <>
      <motion.g variants={{ off: { x: -14 }, on: { x: 0, transition: { delay, type: 'spring', stiffness: 60, damping: 11 } }, hover: { x: [0, 5, 0], transition: { duration: 0.7 } } }}>
        <motion.g animate={{ y: [0, -0.7, 0] }} transition={loop(0.9, 'easeInOut')}>{P('M8.5 32H6.5a2.5 2.5 0 0 1-2.5-2.5V25l5-2 5-8h15l7 8 5.5 1.5a3 3 0 0 1 2.3 2.9v2.1a2.5 2.5 0 0 1-2.5 2.5H40M17.5 32h13M9 23h27M22 15v8')}</motion.g>
        {P('M13 36.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9M35 36.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9')}
      </motion.g>
      <motion.path d="M2 41h44" strokeDasharray="5 5" animate={{ strokeDashoffset: [0, 10] }} transition={{ repeat: Infinity, duration: 0.7, ease: 'linear' }} opacity=".6" />
    </>,
    snow: (
      <g className="turn" style={{ animationDuration: '22s' }}>
        {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a} 24 24)`}>{P('M24 6v36M18.5 9.5 24 15l5.5-5.5M18.5 38.5 24 33l5.5 5.5', a)}</g>)}
      </g>
    ),
  }[name]
  return (
    <motion.span variants={{ hover: { scale: 1.1, rotate: -4 } }} transition={{ type: 'spring', stiffness: 300, damping: 14 }} className="relative grid size-18 place-items-center rounded-full bg-night/45 text-gold">
      <svg viewBox="0 0 72 72" aria-hidden className="absolute inset-0 size-full" fill="none" stroke="currentColor">
        <circle cx="36" cy="36" r="34.5" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" className="turn" style={{ animationDuration: '40s' }} />
      </svg>
      <svg viewBox="0 0 48 48" aria-hidden className="size-11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{art}</svg>
    </motion.span>
  )
}
