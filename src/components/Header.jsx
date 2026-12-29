import { useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Dialog } from 'radix-ui'
import { Cross1Icon, HamburgerMenuIcon } from '@radix-ui/react-icons'
import Button from './ui/Button'
import { HALL } from '../data/hall'

const LINKS = [['#services', 'Occasions'], ['#hall', 'The hall'], ['#gallery', 'Gallery'], ['#plan', 'Packages'], ['#faq', 'Questions']]

export default function Header() {
  const { scrollY } = useScroll()
  const [solid, setSolid] = useState(false)
  const [hover, setHover] = useState(null)
  const [menu, setMenu] = useState(false)
  useMotionValueEvent(scrollY, 'change', () => {
    const top = document.getElementById('top')
    setSolid(top ? top.getBoundingClientRect().bottom < 70 : false)
  })
  return (
    <header className={`fixed inset-x-0 top-0 z-20 flex items-center gap-1 px-[max(4vw,16px)] py-3 text-ivory transition-colors duration-300 ${solid ? 'bg-carpet' : ''}`}>
      <a href="#top" className="mr-auto font-show text-[clamp(18px,2vw,22px)] whitespace-nowrap">{HALL.name}</a>
      <nav className="hidden lg:flex" onPointerLeave={() => setHover(null)}>
        {LINKS.map(([to, name]) => (
          <a key={to} href={to} onPointerEnter={() => setHover(to)} onFocus={() => setHover(to)} onBlur={() => setHover(null)} className="relative px-4 py-2.5 font-medium whitespace-nowrap">
            {hover === to && <motion.span layoutId="nav" className="absolute inset-0 rounded-full bg-ivory/15" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className="relative">{name}</span>
          </a>
        ))}
      </nav>
      <Button asChild className="ml-3 max-sm:min-h-11 max-sm:px-4 max-sm:text-[15px]"><a href="#plan"><span className="sm:hidden">Book a date</span><span className="max-sm:hidden">Check your date</span></a></Button>
      <Dialog.Root open={menu} onOpenChange={setMenu}>
        <Dialog.Trigger className="ml-1 -mr-2 grid size-11 place-items-center rounded-full hover:bg-ivory/15 lg:hidden" aria-label="Open menu"><HamburgerMenuIcon className="size-5" /></Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-30 bg-night/70 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 right-0 z-40 flex w-[min(320px,82vw)] flex-col gap-1 bg-carpet p-6 text-ivory data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet">
            <div className="mb-4 flex items-center justify-between">
              <Dialog.Title className="text-[22px]">Menu</Dialog.Title>
              <Dialog.Close className="grid size-11 place-items-center rounded-full hover:bg-ivory/15" aria-label="Close menu"><Cross1Icon className="size-5" /></Dialog.Close>
            </div>
            {LINKS.map(([to, name], i) => (
              <motion.a key={to} href={to} onClick={() => setMenu(false)} initial={{ x: 40 }} animate={{ x: 0 }} transition={{ delay: 0.06 + i * 0.05, type: 'spring', stiffness: 260, damping: 24 }} className="border-b border-ivory/20 py-4 font-show text-2xl">{name}</motion.a>
            ))}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  )
}
