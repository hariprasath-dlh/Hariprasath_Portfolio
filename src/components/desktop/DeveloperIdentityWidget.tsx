import { memo, useSyncExternalStore } from 'react'
import { ArrowUpRight, Code2 } from 'lucide-react'
import { motion } from 'motion/react'
import { useHome } from '../layout/HomeContext'
import { usePreferences } from '../../state/preferences'
import '../../styles/identity-widget.css'

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
function subscribeMotion(update: () => void) {
  motionPreference.addEventListener('change', update)
  return () => motionPreference.removeEventListener('change', update)
}

export const DeveloperIdentityWidget = memo(function DeveloperIdentityWidget() {
  const { activate } = useHome()
  const systemReduced = useSyncExternalStore(subscribeMotion, () => motionPreference.matches)
  const reduced = usePreferences(state => state.reduceMotion) || systemReduced
  return <motion.button type="button" className="identity-widget relative isolate overflow-hidden text-left"
    aria-label="Open About Me — Developer Identity" data-motion={reduced ? 'off' : 'on'}
    whileHover={reduced ? undefined : { y: -4 }} transition={{ duration: .2 }}
    onClick={() => activate('about')}>
    <span className="identity-mark" aria-hidden="true">HLV</span>
    <span className="identity-label">DEVELOPER IDENTITY <Code2 size={17}/></span>
    <span className="identity-name">HARIPRASATH LV</span>
    <span className="identity-role">SOFTWARE DEVELOPER</span>
    <span className="identity-footer"><i aria-hidden="true"/>Build. Learn. Evolve.<ArrowUpRight size={18}/></span>
  </motion.button>
})

