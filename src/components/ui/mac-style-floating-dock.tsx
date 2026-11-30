import { useRef, type ReactNode } from 'react'
import { usePreferences } from '../../state/preferences'

export default function MacFloatingDock({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const reduceMotion = usePreferences(state=>state.reduceMotion)

  function magnify(pointer: number | null) {
    const row = root.current!
    const enabled = !reduceMotion && matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches
    const left = row.getBoundingClientRect().left
    const buttons = Array.from(row.querySelectorAll<HTMLButtonElement>('button[data-app]'))
    let total = 0
    const shifts = buttons.map(button => {
      const width = button.offsetWidth
      const distance = (pointer ?? 0) - (left + button.parentElement!.offsetLeft + width / 2)
      const scale = enabled && pointer !== null ? 1 + 0.85 * Math.exp(-(distance ** 2) / (2 * 62 ** 2)) : 1
      button.style.setProperty('--zoom', String(scale))
      button.parentElement!.style.setProperty('--zoom', String(scale))
      const extra = width * (scale - 1)
      const shift = total + extra / 2
      total += extra
      return shift
    })
    buttons.forEach((button, i) => button.parentElement!.style.setProperty('--shift', (shifts[i] - total / 2) + 'px'))
    row.style.setProperty('--overhang', -total / 2 + 'px')
  }

  return <div ref={root} data-dock="" className="mac-dock floating-taskbar" role="group" aria-label="Dock"
    onPointerMove={e => magnify(e.pointerType === 'touch' ? null : e.clientX)}
    onPointerLeave={() => magnify(null)}
    onFocus={e => { const b = e.target.closest('button'); if (b) magnify(root.current!.getBoundingClientRect().left + b.parentElement!.offsetLeft + b.offsetWidth / 2) }}
    onBlur={() => magnify(null)}
    onClick={e => {
      const art = (e.target as Element).closest('button')?.querySelector('.app-art')
      if (art && !reduceMotion && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
        art.animate([{translate:'0 0'},{translate:'0 -22px',offset:.3},{translate:'0 0',offset:.55},{translate:'0 -9px',offset:.75},{translate:'0 0'}], {duration:700,easing:'ease-out'})
      }
    }}>{children}</div>
}

