import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useDevice } from '../hooks/useDevice'
import { useBootProgress } from '../hooks/useBootProgress'
import { wallpapers } from '../data/wallpapers'
import { LockScreen } from './LockScreen'

import { SystemMark } from './SystemMark'
import { usePreferences } from '../state/preferences'

export function Startup() {
  const device = useDevice()
  const progress = useBootProgress()
  const systemReduced = useReducedMotion()
  const preferenceReduced = usePreferences(state=>state.reduceMotion)
  const reduced = systemReduced || preferenceReduced
  const [stage, setStage] = useState<'loading' | 'locked' | 'unlocking' | 'unlocked'>('loading')
  const [lockSession,setLockSession]=useState(0)
  useEffect(()=>{
    function lock(){setLockSession(value=>value+1);setStage('locked')}
    window.addEventListener('portfolio:lock',lock)
    return ()=>window.removeEventListener('portfolio:lock',lock)
  },[])
  const unlock = useCallback(() => setStage(current => current === 'locked' ? 'unlocking' : current), [])
  const complete = useCallback(() => setStage('unlocked'), [])
  useEffect(() => {
    const image = new Image()
    image.src = wallpapers[device].lock
    void image.decode().catch(() => {})
  }, [device])
  useEffect(() => {
    if (stage !== 'loading' || progress < 100) return
    const timer = window.setTimeout(() => setStage('locked'), 180)
    return () => clearTimeout(timer)
  }, [progress, stage])

  return <main className="startup grid place-items-center text-center" data-stage={stage}>
    <AnimatePresence mode="wait">
      {stage === 'loading' && <motion.section key="boot" className="boot" exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.24 }}>
        <SystemMark className="startup-mark" />
        <div className="percentage" aria-hidden="true">{progress}%</div>
        <div className="track" role="progressbar" aria-label="Starting portfolio" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="fill" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </motion.section>}
      {stage !== 'loading' && <LockScreen key={lockSession} device={device} stage={stage} onUnlock={unlock} onComplete={complete} />}
    </AnimatePresence>
  </main>
}

