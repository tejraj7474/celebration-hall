import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react'
import OccasionIcon from './ui/OccasionIcon'
import { OCCASIONS } from '../data/occasions'

export default function Services({ onPick }) {
  return (
    <section id="services" className="band bg-wine text-ivory">
      <div className="inner">
        <h2 className="text-center">What are you celebrating?</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
          {OCCASIONS.map((o) => <Card key={o.id} {...o} onPick={onPick} />)}
        </div>
      </div>
    </section>
  )
}

// The card leans towards the pointer and light slides over the picture.
function Card({ id, name, note, photo, onPick }) {
  const x = useMotionValue(0), y = useMotionValue(0), calm = { stiffness: 220, damping: 18 }
  const rx = useSpring(x, calm), ry = useSpring(y, calm)
  const transform = useMotionTemplate`perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg)`
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 18); rx.set(-((e.clientY - r.top) / r.height - 0.5) * 14)
  }
  return (
    <button onClick={() => onPick(id)} onPointerMove={move} onPointerLeave={() => { rx.set(0); ry.set(0) }} className="group flex flex-col items-center rounded-2xl text-center">
      <motion.span style={{ transform }} className="relative block w-full">
        <span className="relative block overflow-hidden rounded-2xl ring-1 ring-gold/40 transition-shadow duration-300 group-hover:shadow-[0_18px_44px_#0009] group-hover:ring-gold">
          <img src={photo} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover object-[50%_42%] transition-transform duration-700 group-hover:scale-110" />
          <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,#fff0_35%,#fff6_50%,#fff0_65%)] transition-transform duration-900 group-hover:translate-x-full" />
        </span>
        <span className="absolute -bottom-6.5 left-1/2 grid size-13 -translate-x-1/2 place-items-center rounded-full border border-gold bg-wine text-gold transition-colors duration-300 group-hover:bg-gold group-hover:text-wine"><OccasionIcon id={id} /></span>
      </motion.span>
      <span className="mt-9 font-show text-xl leading-tight">{name}</span>
      <span className="mt-1.5 text-base leading-snug opacity-90">{note}</span>
    </button>
  )
}
