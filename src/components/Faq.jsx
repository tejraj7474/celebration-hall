import { Accordion } from 'radix-ui'
import { PlusIcon } from '@radix-ui/react-icons'
import HallMap from './HallMap'
import { FAQ } from '../data/hall'

export default function Faq() {
  return (
    <section id="faq" className="band bg-ivory">
      <div className="inner grid gap-x-[clamp(28px,4vw,56px)] gap-y-9 md:grid-cols-[5fr_7fr]">
        <h2 className="sr-only">Questions before you book</h2>
        <HallMap />
        <div>
          <Accordion.Root type="single" collapsible defaultValue="0">
            {FAQ.map(([q, a], i) => (
              <Accordion.Item key={q} value={String(i)} className="border-b border-[#dcb3a5]">
                <Accordion.Header className="font-sans">
                  <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 py-4.5 text-left text-lg font-bold">{q}
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blush transition-all duration-400 ease-spring group-data-[state=open]:rotate-135 group-data-[state=open]:bg-carpet group-data-[state=open]:text-ivory"><PlusIcon className="size-5" /></span>
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden data-[state=closed]:animate-close data-[state=open]:animate-open"><p className="max-w-[64ch] pb-5">{a}</p></Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
          <p className="pt-4 text-sm">Sample policies. Replace with your own terms.</p>
        </div>
      </div>
    </section>
  )
}
