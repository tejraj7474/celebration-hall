// Thin gold line icons, one per occasion.
const PATHS = {
  birthday: <><path d="M7 21h26v12H7zM10 21v-5h20v5M7 27c3 3 5.5 3 8.7 0 3.2 3 5.8 3 8.7 0 3 3 5.3 3 8.6 0" /><path d="M14 16v-5M20 16v-5M26 16v-5M14 8v.01M20 8v.01M26 8v.01" /></>,
  anniversary: <><circle cx="14.5" cy="24" r="8.5" /><circle cx="25.5" cy="24" r="8.5" /><path d="m11 11.5 3.5 4 3.5-4-1.5-2.5h-4z" /></>,
  corporate: <><rect x="6" y="13" width="28" height="19" rx="2.5" /><path d="M15 13V9.5C15 8.7 15.7 8 16.5 8h7c.8 0 1.5.7 1.5 1.5V13M6 21h11M23 21h11M17 19h6v5h-6z" /></>,
  love: <path d="M20 33C9 25.5 6 20.5 6 15.5 6 11.4 9 8.5 12.7 8.5c3 0 5.6 1.8 7.3 4.7 1.7-2.9 4.3-4.7 7.3-4.7 3.7 0 6.7 2.9 6.7 7 0 5-3 10-14 17.5Z" />,
  bride: <><path d="M8 27 6 13l8 6 6-10 6 10 8-6-2 14zM8 32h24" /><path d="M20 24.5v-3M13.5 24.5V23M26.5 24.5V23" /></>,
  groom: <><path d="M17 17 6.5 11.5v17L17 23zM23 17l10.5-5.5v17L23 23z" /><rect x="17" y="15.5" width="6" height="9" rx="1.5" /></>,
}

export default function OccasionIcon({ id, className = 'size-7' }) {
  return <svg viewBox="0 0 40 40" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{PATHS[id]}</svg>
}
