import { motion } from 'motion/react'
import { Slot } from 'radix-ui'

const LOOKS = {
  gold: 'bg-gold text-night hover:bg-[#ffdc97]',
  line: 'border border-ivory/45 text-ivory hover:bg-ivory/10',
}

export default function Button({ look = 'gold', asChild, className = '', ...props }) {
  const Tag = asChild ? MotionSlot : motion.button
  return (
    <Tag
      whileHover={{ y: -2 }} whileTap={{ scale: 0.95, y: 0 }} transition={{ type: 'spring', stiffness: 520, damping: 22 }}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-bold whitespace-nowrap transition-colors disabled:opacity-45 ${LOOKS[look]} ${className}`}
      {...props}
    />
  )
}
const MotionSlot = motion.create(Slot.Root)
