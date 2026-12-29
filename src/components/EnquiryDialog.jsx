import { motion } from 'motion/react'
import { Dialog } from 'radix-ui'
import { Cross2Icon } from '@radix-ui/react-icons'
import Button from './ui/Button'
import { longDate } from './DatePicker'
import { HALL, SLOTS, estimate, rupees } from '../data/hall'
import { OCCASIONS } from '../data/occasions'
import { SCENES } from '../data/scenes'

export default function EnquiryDialog({ open, onOpenChange, form, say }) {
  const { setup, pack, extras, total } = estimate(form)
  const occasion = OCCASIONS.find((o) => o.id === form.occasion)
  const rows = form.date ? [
    ['Occasion', occasion.name],
    ...(form.star.trim() && form.occasion === 'birthday' ? [['Birthday star', form.star.trim()]] : []),
    ['Date', longDate(form.date)],
    ['Time', SLOTS.find((s) => s.id === form.slot).name],
    ['Guests', form.guests],
    ['Setup', setup.name],
    ['Package', pack.name],
    ...(extras.length ? [['Extras', extras.map((e) => e.name).join(', ')]] : []),
    ['Estimate', rupees(total)],
  ] : []
  const message = [`Hello, I'd like to book ${occasion.booking}.`, `Name: ${form.name}`, `Phone: ${form.phone}`, ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n')

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-30 bg-night/80 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-40 max-h-[92svh] w-[min(440px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[28px] bg-ivory text-ink shadow-[0_30px_90px_#000a] outline-none data-[state=closed]:animate-card-out data-[state=open]:animate-card">
          <div className="relative h-38 overflow-hidden">
            <motion.img src={SCENES.find((s) => s.id === setup.id).photo} alt="" initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }} className="size-full object-cover object-[50%_42%]" />
          </div>
          <div className="p-6">
            <Dialog.Title className="text-[30px]">{form.name.trim().split(' ')[0]}, here is your party</Dialog.Title>
            <Dialog.Description className="mt-2">Nothing is sent yet. WhatsApp opens with these details, and you press send there.</Dialog.Description>
            <dl className="mt-4">
              {rows.map(([k, v], i) => (
                <motion.div key={k} initial={{ x: 26 }} animate={{ x: 0 }} transition={{ delay: 0.08 + i * 0.045, type: 'spring', stiffness: 240, damping: 22 }} className="flex justify-between gap-6 border-b border-[#ecd0c4] py-2"><dt>{k}</dt><dd className="text-right font-bold">{v}</dd></motion.div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild><a href={`https://wa.me/${HALL.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener">Open in WhatsApp</a></Button>
              <Button className="bg-blush! text-ink" onClick={() => navigator.clipboard.writeText(message).then(() => say('Message copied'), () => say('Copying is blocked here'))}>Copy message</Button>
            </div>
          </div>
          <Dialog.Close aria-label="Close" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-ivory shadow-[0_2px_10px_#0005] transition-transform duration-300 ease-spring hover:rotate-90"><Cross2Icon className="size-5" /></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
