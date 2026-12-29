import { motion } from 'motion/react'
import { EnvelopeClosedIcon, InstagramLogoIcon, MobileIcon } from '@radix-ui/react-icons'
import Button from './ui/Button'
import { HALL } from '../data/hall'
import { OCCASIONS } from '../data/occasions'

const QUICK = [['#top', 'Home'], ['#services', 'Occasions'], ['#mood', 'Try the lights'], ['#hall', 'The hall'], ['#gallery', 'Gallery'], ['#plan', 'Packages'], ['#faq', 'Questions']]
const LINE = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }
const WhatsApp = (p) => <svg viewBox="0 0 24 24" aria-hidden {...LINE} {...p}><path d="M4 20l1.2-4A8.3 8.3 0 1 1 8.2 19z" /><path d="M9 8.5c.2-.5 1-.6 1.2 0l.6 1.4-.7 1c.6 1.2 1.5 2.1 2.8 2.7l1-.8 1.5.7c.5.3.4 1 0 1.3-2.8 1.8-8-3.3-6.4-6.3z" /></svg>
const Pin = (p) => <svg viewBox="0 0 24 24" aria-hidden {...LINE} {...p}><path d="M12 21.5s-7-6-7-11.5a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5Z" /><circle cx="12" cy="10" r="2.6" /></svg>
const SOCIAL = {
  Instagram: <InstagramLogoIcon className="size-5" />,
  Facebook: <svg viewBox="0 0 24 24" aria-hidden className="size-5.5" {...LINE}><path d="M15.5 4H13.5A3.5 3.5 0 0 0 10 7.5V10H7.5v3.5H10V21h3.5v-7.5h2.3l.7-3.5h-3V8c0-.6.4-1 1-1h1z" /></svg>,
  YouTube: <svg viewBox="0 0 24 24" aria-hidden className="size-5.5" {...LINE}><rect x="3" y="6" width="18" height="12.5" rx="3.5" /><path d="m10.5 9.7 4 2.5-4 2.5z" fill="currentColor" /></svg>,
}
const CONTACT = [[MobileIcon, HALL.phone, `tel:${HALL.phone.replace(/\s/g, '')}`], [EnvelopeClosedIcon, HALL.email, `mailto:${HALL.email}`], [Pin, HALL.address, `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(HALL.mapPlace)}`]]

export default function Footer({ onOccasion }) {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-wine text-ivory">
      <div className="relative overflow-hidden border-b-2 border-gold/70">
        <Branch className="-left-8" /><Branch className="-right-8 -scale-x-100" />
        <div className="relative mx-auto grid max-w-[1000px] items-center gap-x-12 gap-y-8 px-[max(5vw,16px)] py-14 md:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-[clamp(30px,3.8vw,46px)]!">Which day are you celebrating?</h2>
            <p className="mt-3 max-w-[48ch]">Send us the date and the occasion. We reply with the free slots and a price.</p>
            <Button asChild className="mt-6"><a href={`https://wa.me/${HALL.whatsapp}?text=${encodeURIComponent('Hello, I want to check a date for a celebration.')}`} target="_blank" rel="noopener"><WhatsApp className="size-5.5" />Enquire on WhatsApp</a></Button>
          </div>
          <Contact className="border-gold/45 md:border-l md:pl-12" />
        </div>
      </div>

      <div className="mx-auto grid max-w-[1310px] grid-cols-2 gap-x-8 gap-y-10 px-[max(5vw,16px)] py-12 lg:grid-cols-[1.5fr_.9fr_.9fr_1.4fr] lg:divide-x lg:divide-gold/30 lg:[&>*:not(:first-child)]:pl-8">
        <div className="max-lg:col-span-2 lg:pr-4">
          <p className="font-show text-[28px] leading-tight text-gold">{HALL.name}</p>
          <p className="mt-3 max-w-[34ch]">Birthdays, anniversaries, corporate evenings and pre-wedding parties, one celebration at a time.</p>
          <div className="mt-5 flex gap-2.5">
            {Object.entries(HALL.social).map(([name, url]) => <Social key={name} name={name} url={url}>{SOCIAL[name]}</Social>)}
            <Social name="WhatsApp" url={`https://wa.me/${HALL.whatsapp}`}><WhatsApp className="size-5.5" /></Social>
          </div>
        </div>
        <Column title="Quick links">{QUICK.map(([to, name]) => <Item key={to} href={to}>{name}</Item>)}</Column>
        <Column title="Our occasions">{OCCASIONS.map((o) => <Item key={o.id} href="#plan" onClick={() => onOccasion(o.id)}>{o.name}</Item>)}</Column>
        <div className="max-lg:col-span-2"><h3 className="mb-3.5 text-xl text-gold">Get in touch</h3><Contact /></div>
      </div>

      <div className="border-t border-gold/30">
        <div className="mx-auto flex max-w-[1310px] flex-wrap justify-between gap-x-8 gap-y-2 px-[max(5vw,16px)] py-5 text-base">
          <span>© {year} {HALL.name}. Contact details are samples.</span>
          {HALL.poweredBy && <span>Powered by <strong className="text-gold">{HALL.poweredBy}</strong></span>}
        </div>
      </div>
    </footer>
  )
}

function Contact({ className = '' }) {
  return <ul className={`grid gap-1 ${className}`}>{CONTACT.map(([Icon, text, to]) => <li key={text}><a href={to} className="group flex min-h-11 items-center gap-3"><Icon className="size-5 shrink-0 text-gold transition-transform duration-300 ease-spring group-hover:scale-125" /><span className="[overflow-wrap:anywhere] group-hover:text-gold">{text}</span></a></li>)}</ul>
}
function Column({ title, children }) { return <div><h3 className="mb-2.5 text-xl text-gold">{title}</h3><ul>{children}</ul></div> }
function Item({ children, ...link }) {
  return <li><a {...link} className="group inline-flex min-h-9 items-center gap-2 hover:text-gold"><span aria-hidden className="h-px w-2.5 bg-gold transition-all duration-300 group-hover:w-5" />{children}</a></li>
}
function Social({ name, url, children }) {
  return <motion.a href={url} target="_blank" rel="noopener" aria-label={name} whileHover={{ y: -4 }} whileTap={{ scale: 0.92 }} className="grid size-11 place-items-center rounded-xl border border-gold/60 text-gold transition-colors hover:bg-gold hover:text-wine">{children}</motion.a>
}

// Gold leaves that grow when the footer comes into view.
function Branch({ className }) {
  const leaf = (x, y, a, s) => { const r = (d, l) => [x + Math.cos((d * Math.PI) / 180) * l * s, y + Math.sin((d * Math.PI) / 180) * l * s].map((v) => v.toFixed(1)).join(' '); return `M${x} ${y}Q${r(a - 42, 30)} ${r(a, 52)}Q${r(a + 42, 30)} ${x} ${y}M${x} ${y}L${r(a, 40)}` }
  const stem = 'M20 236C46 190 60 150 66 108 70 80 84 46 112 18'
  const leaves = [[27, 222, -10, 1.2], [38, 200, -150, 1.1], [50, 172, -5, 1.25], [57, 150, -140, 1.05], [64, 122, 5, 1.2], [68, 98, -130, 1], [76, 70, 0, 1.1], [90, 44, -120, 0.9], [112, 18, -50, 0.95]]
  return (
    <motion.svg viewBox="0 0 170 240" aria-hidden initial="off" whileInView="on" viewport={{ once: true, amount: 0.3 }} className={`absolute bottom-0 h-full max-h-60 w-44 text-gold/70 max-md:opacity-35 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.3">
      {[stem, ...leaves.map((l) => leaf(...l))].map((d, i) => <motion.path key={i} d={d} variants={{ off: { pathLength: 0, opacity: 0 }, on: { pathLength: 1, opacity: 1, transition: { delay: i ? 0.25 + i * 0.13 : 0, duration: i ? 0.8 : 1.6, ease: 'easeOut' } } }} />)}
    </motion.svg>
  )
}
