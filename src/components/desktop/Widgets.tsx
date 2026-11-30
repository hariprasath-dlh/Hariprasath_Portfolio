import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { usePreferences } from '../../state/preferences'

export function EclipseClock({now,time,period}:{now:Date;time:string;period?:string}) {
  const face = useRef<SVGSVGElement>(null)
  const systemReduced = useReducedMotion()
  const preferenceReduced = usePreferences(s=>s.reduceMotion)
  const reduced = systemReduced || preferenceReduced
  useEffect(() => {
    const hands = face.current!.querySelectorAll<SVGGElement>('.hand')
    let animations: Animation[] = []
    function sync() {
      animations.forEach(a => a.cancel())
      const now = new Date()
      const seconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds()/1000
      animations = Array.from(hands, (hand, i) => {
        const period = [43200, 3600, 60][i]
        return hand.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], {
          duration: period * 1000, iterations: Infinity, delay: -(seconds % period) * 1000,
          easing: reduced ? `steps(${period}, end)` : 'linear',
        })
      })
    }
    sync()
    const timer = window.setInterval(sync, 60000)
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', sync)
      animations.forEach(a => a.cancel())
    }
  }, [reduced])
  return <section className="eclipse-clock" aria-label="Eclipse Clock">
    <svg ref={face} viewBox="0 0 160 160" role="img" aria-label="Analog clock showing local time">
      <defs><linearGradient id="eclipse-ring" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#dfc3ff"/><stop offset=".52" stopColor="#ae527c"/><stop offset="1" stopColor="#ffab73"/>
      </linearGradient></defs>
      <circle cx="80" cy="80" r="74" fill="#21172277" stroke="#f8e5ff30" strokeWidth="2"/>
      <circle cx="80" cy="80" r="74" fill="none" stroke="url(#eclipse-ring)" strokeWidth="3" pathLength="60"
        strokeDasharray={`${now.getMinutes()} 60`} transform="rotate(-90 80 80)"/>
      {Array.from({length:12}, (_, i) => <path key={i} d="M80 16v5" transform={`rotate(${i*30} 80 80)`} stroke="currentColor" opacity={i%3 ? .45 : .9} strokeWidth="2"/> )}
    <g className="hand"><path d="M80 84V50" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round"/></g>
    <g className="hand"><path d="M80 85V32" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round"/></g>
    <g className="hand seconds"><path d="M80 93V18" stroke="#ec5733" strokeWidth="1.6"/></g>
    <circle cx="80" cy="80" r="3.5" fill="#ec5733"/><circle cx="80" cy="80" r="1.3" fill="white"/>
    </svg>
    <div className="eclipse-readout">
      <small>LOCAL TIME</small>
      <time dateTime={now.toISOString()}>{time}<sup>{period}</sup></time>
      <span>{now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</span>
    </div>
  </section>
}

const months = Array.from({length:12}, (_, i) => new Date(2000, i, 1).toLocaleString('en-US', { month: 'long' }))
const weekdays = ['Su','Mo','Tu','We','Th','Fr','Sa']

export function Calendar({ today }: { today: Date }) {
  const [browsed, setBrowsed] = useState<Date | null>(null)
  const month = (browsed ?? today).getMonth()
  const year = (browsed ?? today).getFullYear()
  const start = new Date(year, month, 1).getDay()
  const count = new Date(year, month + 1, 0).getDate()
  function go(y: number, m: number) {
    const next = new Date(y, m, 1)
    if (next.getFullYear() >= 1000 && next.getFullYear() <= 9999) setBrowsed(next)
  }
  return <section className="calendar glass" aria-label="Monthly calendar">
    <div className="calendar-head">
      <select aria-label="Month" value={month} onChange={e => go(year, Number(e.target.value))}>
        {months.map((name,i) => <option key={name} value={i}>{name}</option>)}
      </select>
      <input key={year} aria-label="Year" type="number" min="1000" max="9999" defaultValue={year}
        onBlur={e => { const value = e.target.valueAsNumber; if (e.target.validity.valid && Number.isInteger(value)) go(value, month); else e.target.value = String(year) }}
        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} />
    </div>
    <div className="month-grid" key={year + '-' + month} aria-label={months[month] + ' ' + year}>
      {weekdays.map(d => <span className="weekday" key={d}>{d}</span>)}
      {Array.from({length:count}, (_,i) => <span key={i} style={i === 0 ? {gridColumnStart: start+1} : undefined}
        aria-current={year===today.getFullYear() && month===today.getMonth() && i+1===today.getDate() ? 'date' : undefined}>{i+1}</span>)}
    </div>
    <div className="calendar-nav">
      <button aria-label="Previous month" disabled={year===1000 && month===0} onClick={() => go(year, month-1)}><ChevronLeft size={15}/></button>
      <button onClick={() => setBrowsed(null)}>Today</button>
      <button aria-label="Next month" disabled={year===9999 && month===11} onClick={() => go(year, month+1)}><ChevronRight size={15}/></button>
    </div>
  </section>
}
