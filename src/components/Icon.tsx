import type { CSSProperties } from 'react'

const shapes = {
  flag: <><path d="M4 21V4c5-4 10 4 16-1v11c-6 5-11-3-16 1"/><path d="M5 7.5c4-2 9 3.5 14 0M10 4v9m5-8v9"/></>,
  chart: <><path d="M4 3v17h17"/><path d="M8 15v-4m5 4V6m5 9v-6" strokeWidth="3"/></>,
  target: <><circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4"/><path d="m11 13 9-9m-4 0h4v4"/></>,
  dice: <><rect x="3" y="3" width="18" height="18" rx="4"/><g fill="currentColor" stroke="none"><circle cx="8" cy="8" r="1.5"/><circle cx="16" cy="8" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="8" cy="16" r="1.5"/><circle cx="16" cy="16" r="1.5"/></g></>,
  play: <path d="m7 4 13 8-13 8z"/>,
  pause: <><path d="M8 5v14m8-14v14" strokeWidth="4"/></>,
  reset: <><path d="M3 10a9 9 0 1 1 2 8"/><path d="M3 4v6h6"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4.3 2c-1.2.8-1.8 1.2-1.8 2.6"/><path d="M12 16.7h.01"/></>,
  book: <><path d="M3 4c3.2-.8 6.4-.2 9 2 2.6-2.2 5.8-2.8 9-2v14c-3.2-.8-6.4-.3-9 2-2.6-2.3-5.8-2.8-9-2z"/><path d="M12 6v14"/></>,
  bulb: <><path d="M8.5 15a7 7 0 1 1 7 0c-1.2.8-1.5 1.6-1.5 3h-4c0-1.4-.3-2.2-1.5-3Z"/><path d="M10 21h4"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  trophy: <><path d="M7 3h10v5c0 4-2 6-5 6s-5-2-5-6zM7 5H3v2c0 3 2 4 5 4m9-6h4v2c0 3-2 4-5 4M12 14v5m-4 2h8"/></>,
  minus: <path d="M5 12h14"/>,
  plus: <path d="M5 12h14M12 5v14"/>,
  cursor: <><path d="m4 3 6 16 3-6 6-3z"/><path d="m13 13 6 6"/></>,
  flasks: <><path d="M9 3h6m-5 0v6l-6 9.5A1.6 1.6 0 0 0 5.4 21h13.2a1.6 1.6 0 0 0 1.4-2.5L14 9V3"/><path d="M7 15h10"/></>,
  check: <path d="m4 12 5 5L20 6"/>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>,
  table: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18m-18 5h18M10 4v16"/></>,
  download: <><path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></>,
}
export type IconName = keyof typeof shapes

export function Icon({ name, size = 20, style }: { name: IconName; size?: number; style?: CSSProperties }) {
  return <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={style}>{shapes[name]}</svg>
}

export function Logo() {
  return <svg className="brand-mark" aria-hidden="true" viewBox="0 0 46 44" fill="none">
    <path d="M4 12 22 3l19 9v21L23 42 4 32Z" fill="#233c32"/>
    <path d="m4 11 18-9 19 9-18 10Z" fill="#ffba72" stroke="#233c32" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="m4 11 19 10v19L4 30Z" fill="#ff8f50" stroke="#233c32" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="m23 21 18-10v19L23 40Z" fill="#df703f" stroke="#233c32" strokeWidth="2.5" strokeLinejoin="round"/>
    <g fill="#233c32"><ellipse cx="22" cy="11" rx="3.6" ry="1.9"/><ellipse cx="10.5" cy="19.5" rx="2" ry="2.6" transform="rotate(-25 10.5 19.5)"/><ellipse cx="16.3" cy="29.5" rx="2" ry="2.6" transform="rotate(-25 16.3 29.5)"/><ellipse cx="28.5" cy="29.5" rx="1.8" ry="2.5" transform="rotate(24 28.5 29.5)"/><ellipse cx="35.5" cy="20.5" rx="1.8" ry="2.5" transform="rotate(24 35.5 20.5)"/></g>
  </svg>
}
