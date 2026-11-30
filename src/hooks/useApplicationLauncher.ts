import { useState } from 'react'
import type { Application } from '../data/registry'
import { openResume } from '../utils/resume'
import { profile } from '../data/profile'

export function useApplicationLauncher(onUnavailable?: (message:string)=>void) {
  const [selected, setSelected] = useState<Application | null>(null)
  function openApplication(id: Application) {
    if (id === 'resume') {
      openResume()
      return
    }
    if (id === 'linkedin' || id === 'github' || id === 'instagram') {
      const url=id==='instagram'?profile.instagram:profile.social.find(item=>item.name=== (id==='linkedin'?'LinkedIn':'GitHub'))?.url
      if(url)window.open(url,'_blank','noopener,noreferrer')
      else onUnavailable?.(`The ${id} profile URL is not configured.`)
      return
    }
    if (id === 'email') {
      window.location.href=`mailto:${profile.email}`
      return
    }
    setSelected(id)
    window.dispatchEvent(new CustomEvent('portfolio:open-application', { detail: { id } }))
  }
  return { selected, openApplication }
}
