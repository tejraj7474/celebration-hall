import { useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { Tooltip } from 'radix-ui'
import Header from './components/Header'
import WalkThrough from './components/WalkThrough'
import Services from './components/Services'
import MoodStage from './components/MoodStage'
import HallFacts from './components/HallFacts'
import Evening from './components/Evening'
import Gallery from './components/Gallery'
import PlanParty from './components/PlanParty'
import Faq from './components/Faq'
import Footer from './components/Footer'
import { OCCASIONS } from './data/occasions'
import { Toasts } from './components/ui/Toasts'

const EMPTY = { occasion: 'birthday', setup: 'carpet', guests: 80, pack: 'dinner', extras: [], star: '', name: '', phone: '', date: '', slot: 'evening' }

export default function App({ saved }) {
  const [form, setForm] = useState({ ...EMPTY, ...saved?.form })
  const [toast, setToast] = useState(null)
  const [pictures, setPictures] = useState('all')
  const live = useRef(form)
  useEffect(() => { live.current = form }, [form])
  useEffect(() => { window.claude?.hot?.snapshot?.(() => ({ form: live.current })) }, [])

  const update = useCallback((change) => setForm((f) => ({ ...f, ...change })), [])
  const say = useCallback((text) => setToast({ text, id: Date.now() }), [])
  const pickSetup = useCallback((setup) => {
    update({ setup })
    document.getElementById('plan').scrollIntoView()
  }, [update])

  const pickOccasion = useCallback((id) => {
    update({ occasion: id })
    document.getElementById('plan').scrollIntoView()
    say(`${OCCASIONS.find((o) => o.id === id).name} added to your plan`)
  }, [update, say])

  return (
    <MotionConfig reducedMotion="user">
      <Tooltip.Provider delayDuration={150}>
        <Header />
        <main>
          <WalkThrough star={form.star} onStar={(star) => update({ star })} onPick={pickOccasion} onPhotos={(id) => { setPictures(id); document.getElementById('gallery').scrollIntoView() }} />
          <Services onPick={pickOccasion} />
          <MoodStage onPick={(id, name) => { pickSetup(id); say(`${name} added to your plan`) }} />
          <HallFacts />
          <Evening />
          <Gallery filter={pictures} onFilter={setPictures} />
          <PlanParty form={form} update={update} say={say} />
          <Faq />
        </main>
        <Footer onOccasion={(id) => update({ occasion: id })} />
        <Toasts toast={toast} onClose={() => setToast(null)} />
      </Tooltip.Provider>
    </MotionConfig>
  )
}
