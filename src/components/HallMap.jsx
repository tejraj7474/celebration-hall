import { useEffect, useState } from 'react'
import Button from './ui/Button'
import { HALL } from '../data/hall'

const place = encodeURIComponent(HALL.mapPlace)

// Google Maps needs no key for this kind of embed. If a page is not allowed to load it, the address card stays.
export default function HallMap() {
  const [blocked, setBlocked] = useState(false)
  useEffect(() => {
    const on = (e) => { if (/frame|child/.test(e.effectiveDirective) || /google/.test(e.blockedURI)) setBlocked(true) }
    document.addEventListener('securitypolicyviolation', on)
    return () => document.removeEventListener('securitypolicyviolation', on)
  }, [])
  return (
    <div className="flex h-full min-h-[380px] flex-col overflow-hidden rounded-3xl bg-blush text-ivory shadow-[0_18px_50px_#35110f2e]">
      <div className="relative grow bg-blush text-ink">
        {blocked ? (
          <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-6 text-center">
            <span className="grid size-16 animate-drop place-items-center rounded-full bg-carpet text-ivory"><svg viewBox="0 0 24 24" aria-hidden className="size-9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 21.5s-7-6-7-11.5a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5Z" /><circle cx="12" cy="10" r="2.6" /></svg></span>
            <p className="max-w-[26ch] font-medium">The live map can't load inside this preview. It shows on your own website and on localhost.</p>
          </div>
        ) : <iframe title={`Map of ${HALL.name}`} src={`https://maps.google.com/maps?q=${place}&z=14&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" />}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 bg-carpet px-5 py-4">
        <p className="leading-snug"><strong className="font-show text-xl font-normal">{HALL.name}</strong><br />{HALL.address}</p>
        <Button asChild className="min-h-11 px-5"><a href={`https://www.google.com/maps/dir/?api=1&destination=${place}`} target="_blank" rel="noopener">Get directions</a></Button>
      </div>
    </div>
  )
}
