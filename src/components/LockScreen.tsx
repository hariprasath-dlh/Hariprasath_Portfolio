import { LayoutShell } from './layout/LayoutShell'
import { useEffect, useRef, type PointerEvent } from 'react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { Camera, Flashlight, ArrowRight, LockKeyhole, Wifi } from 'lucide-react'
import { useSystemInfo } from '../hooks/useSystemInfo'
import portrait from '../data/blazer.webp'
import { wallpapers } from '../data/wallpapers'
import '../styles/lock.css'
import { MacDesktop } from './desktop/MacDesktop'
import { HandheldHome } from './HandheldHome'
import { usePreferences } from '../state/preferences'

type Device = keyof typeof wallpapers
type Props = {
  device: Device
  stage: 'locked' | 'unlocking' | 'unlocked'
  onUnlock: () => void
  onComplete: () => void
}

function ClockAndStatus({phone,desktop}:{phone:boolean;desktop:boolean}) {
  const { now,time, period, date, battery } = useSystemInfo()
  return <>
    <div className="system-status">
      <Wifi size={17} strokeWidth={2.5} aria-hidden="true" />
      {battery !== null && <span>{battery}%</span>}
      <svg width="26" height="14" viewBox="0 0 26 14" role="img" aria-label={battery === null ? 'Battery level unavailable' : 'Battery'}>
        <rect x="1" y="1.5" width="21" height="11" rx="3" fill="none" stroke="currentColor" />
        <path d="M24 5v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        {battery !== null && <rect x="3" y="3.5" width={17*battery/100} height="7" rx="1.3" fill="currentColor"/>}
      </svg>
    </div>
    <div className="lock-clock">
      <LockKeyhole className="lock-glyph" size={17} aria-hidden="true" />
      <div className="calendar-date">{(phone||desktop)?now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}):date}</div>
      <div className="clock-time" key={phone?time:undefined}>{time}{!phone&&!desktop&&<span>{period}</span>}</div>
    </div>
  </>
}

export function LockScreen({ device, stage, onUnlock, onComplete }: Props) {
  const y = useMotionValue(0)
  const opacity = useMotionValue(1)
  const systemReduced = useReducedMotion()
  const preferenceReduced = usePreferences(state=>state.reduceMotion)
  const reduced = systemReduced || preferenceReduced
  const gesture = useRef<{ id: number; x: number; y: number; start: number } | null>(null)
  const suppressClick = useRef(false)
  const home = useRef<HTMLImageElement>(null)
  const desktop = device === 'desktop'
  useEffect(() => {
    if (stage !== 'locked') return
    function key(event: KeyboardEvent) {
      if (event.key === 'Enter' && !event.repeat) { event.preventDefault(); onUnlock() }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [stage, onUnlock])
  useEffect(() => {
    y.stop()
    y.set(0)
    gesture.current = null
  }, [device, y])
  useEffect(() => {
    if (stage !== 'unlocking') return
    let active = true
    async function finish() {
      await home.current?.decode().catch(() => {})
      if (!active) return
      if (reduced) { onComplete(); return }
      const value = desktop ? opacity : y
      animate(value, desktop ? 0 : -window.innerHeight, {
        duration: desktop ? 0.5 : 0.46, ease: [0.22, 1, 0.36, 1], onComplete,
      })
    }
    void finish()
    return () => { active = false; opacity.stop(); y.stop() }
  }, [stage, desktop, device, reduced, onComplete, y, opacity])

  function down(e: PointerEvent<HTMLElement>) {
    if (stage !== 'locked' || !e.isPrimary || e.button !== 0) return
    y.stop()
    suppressClick.current = false
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY - y.get(), start: e.timeStamp }
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent<HTMLElement>) {
    const g = gesture.current
    if (g?.id !== e.pointerId) return
    const delta = e.clientY - g.y
    if (Math.abs(delta) > 8 || Math.abs(e.clientX - g.x) > 8) suppressClick.current = true
    if (!desktop && !reduced) y.set(Math.min(0, delta))
  }
  function end(e: PointerEvent<HTMLElement>) {
    const g = gesture.current
    if (g?.id !== e.pointerId) return
    gesture.current = null
    const distance = g.y - e.clientY
    const speed = distance / Math.max(1, e.timeStamp - g.start)
    if (e.type === 'pointerup' && distance > Math.abs(e.clientX - g.x) &&
        (distance >= Math.min(120, window.innerHeight * 0.16) || (distance > 45 && speed > 0.65))) {
      onUnlock()
    } else {
      animate(y, 0, { duration: reduced ? 0 : 0.28, ease: 'easeOut' })
    }
  }
  return <motion.div className="device-screen" data-device={device} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.32 }}>
    <img ref={home} className="home-wallpaper" alt="" draggable={false} src={wallpapers[device].home} />
    {stage !== 'unlocked' && <motion.section aria-label="Lock screen" className="lock-layer" style={{ y, opacity }}
      onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      <img className="lock-wallpaper" src={wallpapers[device].lock} alt="" draggable={false}/>
      {device === 'mobile' && <div className="island" aria-hidden="true" />}
      <ClockAndStatus phone={device==="mobile"} desktop={desktop}/>
      {device==="mobile"&&<div className="lock-shortcuts" aria-hidden="true"><Flashlight/><Camera/></div>}
      {desktop ? <div className="drive-profile">
        <img src={portrait} alt="" draggable={false}/>
        <strong>Hariprasath LV</strong>
        <button className="unlock" disabled={stage!=='locked'} onClick={onUnlock}>Enter Portfolio <ArrowRight size={15}/></button>
        <small>Press Enter to unlock</small>
      </div> : <button className="unlock" disabled={stage !== 'locked'} onClick={e => { if (!suppressClick.current || e.detail === 0) onUnlock() }}>
        <span className={device==='mobile'?'sr-only':undefined}>Swipe up to unlock</span>
        <span className="home-indicator" />
      </button>}
    </motion.section>}
    {stage === 'unlocked' && <span className="sr-only" role="status">Home screen</span>}
    {stage === 'unlocked' && <LayoutShell key={device} device={device}>
      {device === 'desktop' ? <MacDesktop/> : <HandheldHome device={device}/>}
    </LayoutShell>}
  </motion.div>
}

