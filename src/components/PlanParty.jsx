import { useState } from 'react'
import { motion } from 'motion/react'
import { Checkbox, RadioGroup, Select, Slider } from 'radix-ui'
import { CheckIcon, ChevronDownIcon } from '@radix-ui/react-icons'
import Button from './ui/Button'
import RollingNumber from './ui/RollingNumber'
import DatePicker from './DatePicker'
import EnquiryDialog from './EnquiryDialog'
import { EXTRAS, PACKAGES, SETUPS, SLOTS, estimate, rupees } from '../data/hall'
import { SCENES } from '../data/scenes'
import { OCCASIONS } from '../data/occasions'
import OccasionIcon from './ui/OccasionIcon'

const spring = { type: 'spring', stiffness: 380, damping: 32 }

export default function PlanParty({ form, update, say }) {
  const [errors, setErrors] = useState({})
  const [open, setOpen] = useState(false)
  const { total } = estimate(form)
  const set = (key, value) => { update({ [key]: value }); setErrors((e) => ({ ...e, [key]: undefined })) }

  const submit = (e) => {
    e.preventDefault()
    const found = {}
    if (!form.name.trim()) found.name = 'Enter your name'
    if (form.phone.replace(/\D/g, '').length < 10) found.phone = 'Enter a 10-digit phone number'
    if (!form.date) found.date = 'Choose a date'
    setErrors(found)
    const first = Object.keys(found)[0]
    first ? document.getElementById(`f-${first}`).focus() : setOpen(true)
  }

  return (
    <section id="plan" className="band bg-blush">
      <div className="inner">
        <h2>Plan it and see the cost</h2>
        <p className="mt-3">Sample prices, before tax. Your final quote is confirmed by the hall.</p>
        <form onSubmit={submit} noValidate className="mt-9 grid items-start gap-[clamp(24px,4vw,56px)] min-[860px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="grid gap-9">
            <Group title="Occasion" id="g-occasion">
              <RadioGroup.Root value={form.occasion} onValueChange={(v) => set('occasion', v)} aria-labelledby="g-occasion" className="flex flex-wrap gap-2">
                {OCCASIONS.map((o) => (
                  <RadioGroup.Item key={o.id} value={o.id} className="group relative flex min-h-12 items-center gap-2 rounded-full bg-ivory pr-5 pl-3.5">
                    {form.occasion === o.id && <motion.span layoutId="plan-occasion" transition={spring} className="absolute inset-0 rounded-full bg-carpet" />}
                    <OccasionIcon id={o.id} className="relative size-6.5 text-carpet transition-colors group-data-[state=checked]:text-gold" />
                    <span className="relative font-medium transition-colors group-data-[state=checked]:text-ivory">{o.name}</span>
                  </RadioGroup.Item>
                ))}
              </RadioGroup.Root>
            </Group>

            <Group title="Setup" id="g-setup">
              <RadioGroup.Root value={form.setup} onValueChange={(v) => set('setup', v)} aria-labelledby="g-setup" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SETUPS.map((s, i) => (
                  <RadioGroup.Item key={s.id} value={s.id} className="group relative flex flex-col rounded-[20px] p-1.5 text-left leading-snug">
                    {form.setup === s.id && <motion.span layoutId="plan-setup" transition={spring} className="absolute inset-0 rounded-[20px] bg-carpet" />}
                    <span className="relative block w-full overflow-hidden rounded-[14px]"><img src={SCENES[i].photo} alt="" loading="lazy" className="aspect-3/4 w-full object-cover transition-transform duration-500 group-hover:scale-106" /></span>
                    <span className="relative block px-1.5 pt-2 pb-1.5 transition-colors group-data-[state=checked]:text-ivory"><span className="font-bold">{s.name}</span><br />{rupees(s.price)}</span>
                  </RadioGroup.Item>
                ))}
              </RadioGroup.Root>
            </Group>

            <Group title="Guests" id="g-guests">
              <Slider.Root value={[form.guests]} onValueChange={([v]) => set('guests', v)} min={20} max={150} step={5} className="group relative mt-11 flex h-11 touch-none items-center select-none">
                <Slider.Track className="relative h-2.5 grow rounded-full bg-[#e6b9ab]"><Slider.Range className="absolute h-full rounded-full bg-carpet" /></Slider.Track>
                <Slider.Thumb aria-labelledby="g-guests" className="relative block size-8 rounded-full border-4 border-carpet bg-ivory transition-transform duration-300 ease-spring hover:scale-112 active:scale-95">
                  <span className="absolute bottom-10 left-1/2 w-max -translate-x-1/2 rounded-full bg-carpet px-3.5 py-1 font-bold text-ivory after:absolute after:top-full after:left-1/2 after:-mt-1 after:size-2.5 after:-translate-x-1/2 after:rotate-45 after:bg-carpet">{form.guests}</span>
                </Slider.Thumb>
              </Slider.Root>
              <div className="flex justify-between text-base"><span>20</span><span>150</span></div>
            </Group>

            <Group title="Package" id="g-pack">
              <RadioGroup.Root value={form.pack} onValueChange={(v) => set('pack', v)} aria-labelledby="g-pack" className="grid gap-2.5">
                {PACKAGES.map((p) => (
                  <RadioGroup.Item key={p.id} value={p.id} className="group relative flex min-h-15 flex-wrap items-center justify-between gap-x-4 rounded-2xl bg-ivory px-4.5 py-2.5 text-left leading-snug">
                    {form.pack === p.id && <motion.span layoutId="plan-pack" transition={spring} className="absolute inset-0 rounded-2xl bg-carpet" />}
                    <span className="relative transition-colors group-data-[state=checked]:text-ivory"><span className="font-bold">{p.name}</span><br />{p.note}</span>
                    <span className="relative font-bold transition-colors group-data-[state=checked]:text-gold">{p.perGuest ? `${rupees(p.perGuest)} a guest` : 'Included'}</span>
                  </RadioGroup.Item>
                ))}
              </RadioGroup.Root>
            </Group>

            <Group title="Extras" id="g-extras">
              <div role="group" aria-labelledby="g-extras" className="grid gap-2.5 sm:grid-cols-2">
                {EXTRAS.map((x) => (
                  <label key={x.id} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl bg-ivory px-4">
                    <Checkbox.Root checked={form.extras.includes(x.id)} onCheckedChange={(on) => set('extras', on ? [...form.extras, x.id] : form.extras.filter((id) => id !== x.id))} className="grid size-6.5 shrink-0 place-items-center rounded-lg border-2 border-[#b9685b] transition-colors data-[state=checked]:border-carpet data-[state=checked]:bg-carpet">
                      <Checkbox.Indicator className="animate-pop text-ivory"><CheckIcon className="size-5" /></Checkbox.Indicator>
                    </Checkbox.Root>
                    <span className="mr-auto">{x.name}</span><b>{rupees(x.price)}</b>
                  </label>
                ))}
              </div>
            </Group>
          </div>

          <aside className="grid gap-4 rounded-[24px] bg-night p-6.5 text-ivory min-[860px]:sticky min-[860px]:top-21">
            <div><div>Estimated total</div><div className="mt-1.5 font-show text-[44px] text-gold"><RollingNumber value={total} /></div></div>
            <Field label="Your name" error={errors.name} id="f-name"><input id="f-name" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} className={control} /></Field>
            <Field label="Phone" error={errors.phone} id="f-phone"><input id="f-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone} className={control} /></Field>
            <Field label="Party date" error={errors.date} id="f-date"><DatePicker id="f-date" value={form.date} onChange={(v) => set('date', v)} className={control} /></Field>
            <Field label="Time" id="f-slot">
              <Select.Root value={form.slot} onValueChange={(v) => set('slot', v)}>
                <Select.Trigger id="f-slot" className={`${control} group flex items-center justify-between text-left`}><Select.Value /><Select.Icon><ChevronDownIcon className="size-5 transition-transform duration-300 group-data-[state=open]:rotate-180" /></Select.Icon></Select.Trigger>
                <Select.Portal>
                  <Select.Content position="popper" sideOffset={8} className="z-30 w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) rounded-2xl bg-ivory p-1.5 text-ink shadow-[0_16px_50px_#0008] data-[state=closed]:animate-pop-out data-[state=open]:animate-pop">
                    <Select.Viewport>{SLOTS.map((s) => <Select.Item key={s.id} value={s.id} className="flex min-h-11 cursor-pointer items-center justify-between rounded-xl px-3.5 outline-none data-[highlighted]:bg-blush"><Select.ItemText>{s.name}</Select.ItemText><Select.ItemIndicator><CheckIcon className="size-5 text-carpet" /></Select.ItemIndicator></Select.Item>)}</Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            </Field>
            <Button type="submit" className="mt-1">Review my enquiry</Button>
          </aside>
        </form>
      </div>
      <EnquiryDialog open={open} onOpenChange={setOpen} form={form} say={say} />
    </section>
  )
}

const control = 'min-h-12 w-full rounded-xl bg-ivory px-3.5 text-base text-ink aria-invalid:ring-3 aria-invalid:ring-[#ff9d86]'

function Group({ title, id, children }) {
  return <div><h3 id={id} className="mb-3 font-sans text-lg font-bold">{title}</h3>{children}</div>
}

function Field({ label, id, error, children }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium">{label}</label>
      <motion.div animate={error ? { x: [0, -8, 7, -4, 0] } : { x: 0 }} transition={{ duration: 0.35 }}>{children}</motion.div>
      {error && <p role="alert" className="text-[15px] text-[#ffb9a6]">{error}</p>}
    </div>
  )
}
