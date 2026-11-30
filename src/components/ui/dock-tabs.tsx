import { createContext, useContext, useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { usePreferences } from '../../state/preferences'
import { useHome } from '../layout/HomeContext'

const Cursor = createContext<MotionValue<number> | null>(null)
const spring = { mass: 0.1, stiffness: 150, damping: 12 }

export function DockIcon({ children }: { children: ReactNode }) {
  const cursor = useContext(Cursor)!
  const anchor = useRef<HTMLDivElement>(null)
  const systemReduced = useReducedMotion()
  const preferenceReduced = usePreferences(s => s.reduceMotion)
  const { editing } = useHome()
  const enabled = !systemReduced && !preferenceReduced && !editing
  const distance = useTransform(cursor, x => {
    const bounds = anchor.current?.getBoundingClientRect()
    return bounds ? x - bounds.left - bounds.width / 2 : Infinity
  })
  const scale = useSpring(useTransform(distance, [-150, 0, 150], [1, 1.6, 1]), spring)
  const lift = useSpring(useTransform(distance, [-150, 0, 150], [0, -8, 0]), spring)
  const shift = useSpring(useTransform(distance, [-200, -65, 0, 65, 200], [0, 22, 0, -22, 0]), spring)

  return <div ref={anchor} className="dock-anchor">
    <motion.div className="dock-slot spring-slot" style={enabled ? { scale, x: shift, y: lift } : {}}
      whileTap={enabled ? { scale: .95, y: 2 } : undefined} transition={spring}>
      {children}
    </motion.div>
  </div>
}

export function DockTabs({ children, tablet }: { children: ReactNode; tablet: boolean }) {
  const cursor = useMotionValue(Infinity)
  const reset = () => cursor.set(Infinity)
  return <Cursor.Provider value={cursor}>
    <div data-dock="" role="group" aria-label="Dock" className={tablet ? 'handheld-dock spring-dock' : 'mac-dock floating-taskbar spring-dock'}
      onPointerMove={e => { if (e.pointerType !== 'touch') cursor.set(e.clientX) }}
      onPointerLeave={reset} onPointerCancel={reset}
      onFocus={e => {
        if (!e.target.matches(':focus-visible')) return
        const bounds = e.target.closest('.dock-anchor')?.getBoundingClientRect()
        if (bounds) cursor.set(bounds.left + bounds.width / 2)
      }} onBlur={reset}>
      {children}
    </div>
  </Cursor.Provider>
}
